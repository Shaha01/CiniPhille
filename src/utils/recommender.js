/**
 * Recommendation engine: pure functions, no Vue/Pinia, so it can be tested on its own.
 * answers → profile → TMDB discover URLs → candidates → score → diverse top-10.
 */
import { MOODS, COMPANY, LENGTH, ERA, VIBE } from '../data/picker.js'

export const API = 'https://api.themoviedb.org/3/'
export const RESULT_SIZE = 10
const ANIMATION = 16
const POSITION = [1, 0.8, 0.65, 0.55]

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const today = () => new Date().toISOString().slice(0, 10)
const yearOf = (c) => Number((c.release_date || c.first_air_date || '').slice(0, 4)) || null

/** How many relax levels exist (0 = answers as given). */
export const MAX_RELAX = 3

/**
 * Turns wizard answers into everything the engine needs.
 * `relax` loosens the answers step by step when they match too little:
 * 1 = any length, 2 = + any era, 3 = + a third of the vote threshold.
 */
export function buildProfile(a, tasteWeights, relax = 0) {
  const type = a.type
  const mood = MOODS[a.mood][type]
  const comp = COMPANY[a.company]

  const weights = { ...mood.w }
  Object.entries(comp.w).forEach(([g, v]) => { weights[g] = (weights[g] || 0) + v })

  // The mood wins over the company: "family" + "tension" keeps crime allowed.
  const banned = new Set([...mood.no, ...comp.no].filter((g) => !(g in mood.w)))
  // Animation only when the answers or the taste profile ask for it.
  if (!(ANIMATION in weights) && !((tasteWeights[ANIMATION] || 0) > 0.5)) banned.add(ANIMATION)

  // Only strong mood genres go into the query; weak ones just add to the score.
  const mainGenres = Object.entries(mood.w).filter(([, v]) => v >= 0.5).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([g]) => g)
  const topSum = Object.values(weights).filter((v) => v > 0).sort((x, y) => y - x).slice(0, 2).reduce((s, v) => s + v, 0) * 0.75 || 1

  const vibe = VIBE[a.vibe]
  return {
    type,
    weights,
    banned,
    mainGenres,
    keywords: mood.kw || [],
    topSum,
    relax,
    length: relax >= 1 ? LENGTH[type].any : LENGTH[type][a.length] || LENGTH[type].any,
    era: relax >= 2 ? ERA.any : ERA[a.era],
    vibe: relax >= 3 ? { minVotes: Math.round(vibe.minVotes / 3), maxVotes: null } : vibe,
    vibeKey: a.vibe
  }
}

export function discoverQueries(p, round, lang, apiKey) {
  const dateKey = p.type === 'movie' ? 'primary_release_date' : 'first_air_date'
  const base = {
    api_key: apiKey,
    language: lang,
    include_adult: 'false',
    with_genres: p.keywords.length ? '' : p.mainGenres.join('|'),
    with_keywords: p.keywords.join('|'),
    without_genres: [...p.banned].join(','),
    'vote_count.gte': String(p.vibe.minVotes),
    'vote_average.gte': p.vibeKey === 'gems' ? '6.8' : '6.2',
    [`${dateKey}.lte`]: p.era.to ? `${p.era.to}-12-31` : today()
  }
  if (p.vibe.maxVotes) base['vote_count.lte'] = String(p.vibe.maxVotes)
  if (p.era.from) base[`${dateKey}.gte`] = `${p.era.from}-01-01`
  if (p.length.gte) base['with_runtime.gte'] = String(p.length.gte)
  if (p.length.lte) base['with_runtime.lte'] = String(p.length.lte)
  ;['with_genres', 'with_keywords', 'without_genres'].forEach((k) => { if (!base[k]) delete base[k] })

  const page = 1 + round * 2
  const byPopularity = { ...base, sort_by: 'popularity.desc' }
  const byRating = { ...base, sort_by: 'vote_average.desc' }
  const list = p.vibeKey === 'gems'
    ? [[byRating, page], [byRating, page + 1], [byPopularity, page]]
    : [[byPopularity, page], [byPopularity, page + 1], [byRating, round + 1]]

  return list.map(([params, pg]) =>
    `${API}discover/${p.type}?${new URLSearchParams({ ...params, page: String(pg) })}`)
}

/** Scores a candidate. Returns null if it breaks a hard rule. */
export function score(c, p, taste) {
  const genres = c.genre_ids || []
  if (!genres.length || genres.some((g) => p.banned.has(g))) return null

  const y = yearOf(c)
  if (p.era.from && (!y || y < p.era.from)) return null
  if (p.era.to && (!y || y > p.era.to)) return null

  const votes = c.vote_count || 0
  const minVotes = c.seeds?.length ? Math.max(50, p.vibe.minVotes * 0.4) : p.vibe.minVotes * 0.8
  if (votes < minVotes) return null

  // TMDB lists the main genre first, so later genres count for less.
  const mood = clamp(genres.reduce((s, g, i) => s + (p.weights[g] || 0) * (POSITION[i] ?? 0.5), 0) / p.topSum)
  if (mood < 0.25) return null

  // Bayesian rating so 9.0 from 40 votes does not beat 8.4 from 20k.
  const m = 300
  const bayes = (votes / (votes + m)) * (c.vote_average || 0) + (m / (votes + m)) * 6.6
  const quality = clamp((bayes - 5.5) / 3)

  let tasteFit = 0
  if (taste.norm > 0) {
    const dot = genres.reduce((s, g) => s + (taste.w[g] || 0), 0)
    tasteFit = clamp(dot / (Math.sqrt(genres.length) * taste.norm), -1, 1)
  }

  const fame = clamp(Math.log10((c.popularity || 0) + 1) / 2.5)
  const obscurity = 1 - clamp(Math.log10(votes + 1) / Math.log10(p.vibe.maxVotes || 1500))
  const vibe = p.vibeKey === 'hits' ? 0.12 * fame : p.vibeKey === 'gems' ? 0.12 * obscurity : 0.06 * fame

  const seedBonus = Math.min(0.3, 0.15 * (c.seeds?.length || 0))
  const jitter = Math.random() * 0.04

  return {
    total: 0.38 * mood + 0.27 * quality + 0.18 * tasteFit + vibe + seedBonus + jitter,
    mood,
    quality,
    tasteFit
  }
}

/** Greedy top-N with a penalty for repeating the same lead genre. */
export function pickDiverse(ranked, n) {
  const chosen = []
  const leadCount = {}
  const rest = [...ranked]
  while (chosen.length < n && rest.length) {
    let best = 0
    let bestVal = -Infinity
    rest.forEach((c, i) => {
      const val = c.score.total - 0.06 * (leadCount[c.genre_ids[0]] || 0)
      if (val > bestVal) { bestVal = val; best = i }
    })
    const [c] = rest.splice(best, 1)
    leadCount[c.genre_ids[0]] = (leadCount[c.genre_ids[0]] || 0) + 1
    chosen.push(c)
  }
  return { chosen, rest }
}
