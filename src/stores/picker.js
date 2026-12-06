import axios from 'axios'
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiKey } from '@/apiUrl.js'
import { useSettings } from '@/stores/settings.js'
import { usePopular } from '@/stores/popular.js'
import { useTaste } from '@/stores/taste.js'
import { STEPS } from '@/data/picker.js'
import { API, RESULT_SIZE, MAX_RELAX, buildProfile, discoverQueries, score, pickDiverse } from '@/utils/recommender.js'

export const usePicker = defineStore('picker', () => {
  const answers = ref({})
  const step = ref(-1) // -1 intro, 0..n questions, n = results
  const status = ref('idle') // idle | loading | done | empty | error
  const results = ref([])
  const pool = ref([])
  const analyzed = ref(0)
  const round = ref(0)
  const resultsLang = ref('')
  const shown = ref(new Set())
  const relaxed = ref(0) // 0 = answers matched as given

  const total = STEPS.length
  const isResults = computed(() => step.value >= total)

  const editing = ref(false)

  const start = () => { step.value = 0 }

  const finish = () => {
    editing.value = false
    step.value = total
    round.value = 0
    shown.value = new Set()
    pool.value = []
    run()
  }

  const answer = (key, value) => {
    const changedType = key === 'type' && answers.value.type !== value
    answers.value = { ...answers.value, [key]: value }
    // Length options depend on the type, so drop a stale answer.
    if (changedType) delete answers.value.length

    // Editing from the results: jump back unless a later answer is now missing.
    const missing = STEPS.findIndex((s) => !answers.value[s.key])
    if (editing.value) {
      if (missing === -1) return finish()
      step.value = missing
      return
    }
    if (step.value + 1 >= total) return finish()
    step.value += 1
  }

  /** Re-open one question from the results screen. */
  const edit = (index) => {
    editing.value = true
    step.value = index
  }

  const back = () => {
    if (editing.value) return finish()
    if (step.value > 0) step.value -= 1
  }

  const restart = () => {
    editing.value = false
    answers.value = {}
    results.value = []
    pool.value = []
    shown.value = new Set()
    round.value = 0
    status.value = 'idle'
    step.value = 0
  }

  let runId = 0

  async function run({ more = false } = {}) {
    const settings = useSettings()
    const taste = useTaste()
    const popular = usePopular()
    const id = ++runId

    if (more) {
      results.value.forEach((r) => shown.value.add(r.id))
      round.value += 1
    } else {
      pool.value = []
    }

    status.value = 'loading'
    const lang = settings.lang
    const excluded = taste.excluded(answers.value.type)
    const seeds = taste.seeds(answers.value.type, 3)
    const tw = taste.genreWeights
    const tasteVec = { w: tw, norm: Math.sqrt(Object.values(tw).reduce((s, v) => s + v * v, 0)) }

    const byId = new Map()
    pool.value.forEach((c) => byId.set(c.id, { ...c }))
    const minDelay = new Promise((r) => setTimeout(r, 900)) // let the loading screen breathe
    const genresReady = answers.value.type === 'movie'
      ? (popular.genresMovie.length ? null : popular.getGenres('movie'))
      : (popular.genresTv.length ? null : popular.getGenres('tv'))

    let ranked = []
    let anyOk = false
    let usedRelax = 0

    // Answers as given first; loosen them only if they match fewer than 10 titles.
    for (let relax = 0; relax <= MAX_RELAX; relax++) {
      const p = buildProfile(answers.value, tw, relax)
      const urls = discoverQueries(p, round.value, lang, apiKey).map((url) => ({ url }))
      if (relax === 0) {
        seeds.forEach((s) => urls.push({
          url: `${API}${p.type}/${s.id}/recommendations?api_key=${apiKey}&language=${lang}&page=${1 + (round.value % 2)}`,
          seed: s.title
        }))
      }

      const responses = await Promise.allSettled(urls.map((u) => axios.get(u.url)))
      if (id !== runId) return // a newer run started meanwhile

      // Merge candidates; titles coming from several seeds remember all of them.
      responses.forEach((r, i) => {
        if (r.status !== 'fulfilled') return
        anyOk = true
        ;(r.value.data.results || []).forEach((c) => {
          const cur = byId.get(c.id) || { ...c, seeds: [] }
          if (urls[i].seed && !cur.seeds.includes(urls[i].seed)) cur.seeds.push(urls[i].seed)
          byId.set(c.id, cur)
        })
      })
      if (!anyOk) break

      ranked = []
      byId.forEach((c) => {
        if (excluded.has(c.id) || shown.value.has(c.id)) return
        const s = score(c, p, tasteVec)
        if (s) ranked.push({ ...c, score: s })
      })
      usedRelax = relax
      if (ranked.length >= RESULT_SIZE) break
    }

    await Promise.all([minDelay, genresReady])
    if (id !== runId) return

    if (!anyOk) {
      status.value = 'error'
      return
    }

    ranked.sort((x, y) => y.score.total - x.score.total)
    const { chosen, rest } = pickDiverse(ranked, RESULT_SIZE)
    analyzed.value = byId.size
    relaxed.value = usedRelax
    pool.value = rest
    results.value = chosen
    resultsLang.value = lang
    status.value = chosen.length ? 'done' : 'empty'
  }

  /** "Seen" / "Not for me" removes the card and slides in the next best one. */
  const replace = (id) => {
    const idx = results.value.findIndex((r) => r.id === id)
    if (idx === -1) return
    shown.value.add(id)
    const taste = useTaste()
    const excluded = taste.excluded(answers.value.type)
    const nextIdx = pool.value.findIndex((c) => !excluded.has(c.id) && !shown.value.has(c.id))
    const copy = [...results.value]
    if (nextIdx === -1) {
      copy.splice(idx, 1)
    } else {
      const [next] = pool.value.splice(nextIdx, 1)
      copy.splice(idx, 1, next)
    }
    results.value = copy
  }

  return { answers, step, status, results, analyzed, round, resultsLang, relaxed, total, isResults, editing, start, answer, edit, back, restart, run, replace }
})
