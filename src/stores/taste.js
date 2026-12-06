import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useFavorites } from '@/stores/favorites.js'

const STORAGE_KEY = 'ciniphile_taste'

// How strongly each signal pulls the genre profile.
const SIGNAL = { like: 1, fav: 0.8, seen: 0.15, nope: -0.8 }

const keyOf = (type, id) => `${type}:${Number(id)}`

/**
 * Local taste profile: reactions to picks + favorites → genre weights.
 * No account: everything lives in localStorage and can be exported as JSON.
 */
export const useTaste = defineStore('taste', () => {
  const favorites = useFavorites()

  const load = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
    } catch {
      return {}
    }
  }

  // { 'movie:123': { r: 'like'|'seen'|'nope', type, id, title, poster, g: [genreIds], ts } }
  const reactions = ref(load())

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reactions.value))
    } catch (e) {
      console.error('Failed to save taste profile:', e)
    }
  }

  const reactionOf = (type, id) => reactions.value[keyOf(type, id)]?.r || null

  const react = (item, type, r) => {
    const k = keyOf(type, item.id)
    if (reactions.value[k]?.r === r) {
      delete reactions.value[k]
    } else {
      reactions.value[k] = {
        r,
        type,
        id: Number(item.id),
        title: item.title || item.name || '',
        poster: item.poster_path || null,
        g: item.genre_ids || (item.genres || []).map((x) => x.id),
        ts: Date.now()
      }
    }
    save()
  }

  const list = computed(() => Object.values(reactions.value).sort((a, b) => b.ts - a.ts))
  const count = computed(() => list.value.length)

  /** Genre → weight, built from reactions and favorites (favorites only if they carry genres). */
  const genreWeights = computed(() => {
    const w = {}
    const add = (genres, v) => (genres || []).forEach((g) => { w[g] = (w[g] || 0) + v })
    list.value.forEach((x) => add(x.g, SIGNAL[x.r] || 0))
    favorites.items.forEach((f) => {
      if (!reactions.value[keyOf(f.media_type, f.id)]) add(f.genre_ids, SIGNAL.fav)
    })
    return w
  })

  const hasSignal = computed(() => Object.values(genreWeights.value).some((v) => v > 0))

  /** Titles to pull TMDB recommendations from: liked first, then favorites. */
  const seeds = (type, limit = 3) => {
    const liked = list.value.filter((x) => x.r === 'like' && x.type === type).map((x) => ({ id: x.id, title: x.title }))
    const favs = favorites.items.filter((f) => f.media_type === type).map((f) => ({ id: Number(f.id), title: f.title || f.name }))
    const seen = new Set()
    return [...liked, ...favs].filter((s) => !seen.has(s.id) && seen.add(s.id)).slice(0, limit)
  }

  /** Ids that should never be recommended again: seen, disliked or already in favorites. */
  const excluded = (type) => {
    const ids = new Set()
    list.value.forEach((x) => { if (x.type === type && x.r !== 'like') ids.add(x.id) })
    favorites.items.forEach((f) => { if (f.media_type === type) ids.add(Number(f.id)) })
    return ids
  }

  const exportJson = () => JSON.stringify({ app: 'ciniphile', version: 1, exportedAt: new Date().toISOString(), reactions: reactions.value, favorites: favorites.items }, null, 2)

  /** Merges an exported profile into the current one. Returns false if the file is not ours. */
  const importJson = (text) => {
    const data = JSON.parse(text)
    if (!data || data.app !== 'ciniphile' || typeof data.reactions !== 'object') return false
    Object.entries(data.reactions).forEach(([k, v]) => {
      if (v && v.r && v.type && v.id && (!reactions.value[k] || reactions.value[k].ts < v.ts)) reactions.value[k] = v
    })
    save()
    ;(Array.isArray(data.favorites) ? data.favorites : []).forEach((f) => {
      if (f && f.id && f.media_type && !favorites.isFavorite(f.media_type, f.id)) favorites.toggleFavorite(f, f.media_type)
    })
    return true
  }

  const reset = () => {
    reactions.value = {}
    save()
  }

  return { reactions, list, count, genreWeights, hasSignal, reactionOf, react, seeds, excluded, exportJson, importJson, reset }
})
