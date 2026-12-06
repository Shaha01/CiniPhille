<template>
  <main class="page pick">
    <div class="pick__bg" aria-hidden="true">PICK</div>

    <div class="wrap">
      <div class="sector mono rise"><span>10</span><i></i><b>{{ text.sector }}</b></div>

      <!-- ===== intro ===== -->
      <section v-if="picker.step < 0" class="intro">
        <div class="intro__main">
          <h1 class="h1 rise rise-2" v-html="text.title"></h1>
          <p class="lead rise rise-3">{{ text.lead }}</p>
          <div class="intro__cta rise rise-4">
            <button type="button" class="btn btn--primary" @click="picker.start()">
              <span>{{ text.start }}</span>
              <svg class="arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </button>
            <span v-if="taste.hasSignal" class="chip intro__personal"><i></i>{{ text.personal }}</span>
          </div>
        </div>
        <ol class="intro__steps rise rise-3" aria-hidden="true">
          <li v-for="s in STEPS" :key="s.key">
            <span class="mono">{{ s.code }}</span>
            <b v-html="L(s.title)"></b>
          </li>
        </ol>
      </section>

      <!-- ===== wizard ===== -->
      <section v-else-if="!picker.isResults" class="quiz">
        <div class="quiz__top">
          <div class="quiz__progress" role="progressbar" :aria-valuenow="picker.step + 1" aria-valuemin="1" :aria-valuemax="picker.total">
            <i v-for="(s, i) in STEPS" :key="s.key" :class="{ 'is-done': i < picker.step, 'is-now': i === picker.step }"></i>
          </div>
          <div class="quiz__nav">
            <span class="mono muted">{{ text.step }} <b>{{ String(picker.step + 1).padStart(2, '0') }}</b> / {{ String(picker.total).padStart(2, '0') }}</span>
            <button v-if="picker.step > 0 || picker.editing" type="button" class="link-arrow quiz__back" @click="picker.back()">
              <svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
              {{ text.back }}
            </button>
          </div>
        </div>

        <Transition name="q" mode="out-in">
          <div :key="current.key" class="quiz__step">
            <h2 class="h2 quiz__title" v-html="L(current.title)"></h2>
            <div class="quiz__options" :class="`quiz__options--${options.length}`">
              <button
                v-for="(o, i) in options"
                :key="o.value"
                type="button"
                class="opt"
                :class="{ 'is-active': picker.answers[current.key] === o.value }"
                :style="{ '--i': i }"
                @click="picker.answer(current.key, o.value)"
              >
                <span class="opt__key mono">{{ i + 1 }}</span>
                <b class="opt__label">{{ L(o.label) }}</b>
                <span class="opt__hint">{{ L(o.hint) }}</span>
                <svg class="opt__arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
              </button>
            </div>
            <p class="quiz__keys mono muted">{{ text.keysHint }}</p>
          </div>
        </Transition>
      </section>

      <!-- ===== loading ===== -->
      <section v-else-if="picker.status === 'loading'" class="scan" aria-live="polite">
        <div class="scan__radar" aria-hidden="true"><i></i><i></i><i></i></div>
        <h2 class="h2">{{ text.loading }}<span class="scan__dots"><i>.</i><i>.</i><i>.</i></span></h2>
        <div class="scan__chips">
          <span v-for="(c, i) in answerChips" :key="c.key" class="chip" :style="{ '--i': i }">{{ c.label }}</span>
        </div>
      </section>

      <!-- ===== error / empty ===== -->
      <section v-else-if="picker.status === 'error' || picker.status === 'empty'" class="state">
        <div class="state__box rise">
          <span class="mono muted">{{ picker.status === 'error' ? 'NO SIGNAL' : 'NO MATCH' }}</span>
          <p>{{ picker.status === 'error' ? text.error : text.empty }}</p>
          <div class="results__buttons">
            <button v-if="picker.status === 'error'" type="button" class="btn btn--primary" @click="picker.run()">{{ settings.t('retry') }}</button>
            <button type="button" class="btn btn--ghost" @click="picker.restart()">{{ text.restart }}</button>
          </div>
        </div>
      </section>

      <!-- ===== results ===== -->
      <section v-else-if="picker.status === 'done'" class="results">
        <div class="section__head results__head">
          <div>
            <h1 class="h1 rise" v-html="text.resultsTitle"></h1>
            <p class="mono muted rise rise-2">
              {{ text.analyzed }} <b class="results__count">{{ picker.analyzed }}</b> {{ text.titles }}
              <template v-if="taste.hasSignal"> · <span class="results__personal">{{ text.personal }}</span></template>
              <template v-if="picker.relaxed"> · <span class="results__relaxed">{{ text.relaxed }}</span></template>
            </p>
          </div>
          <div class="results__buttons rise rise-2">
            <button type="button" class="btn btn--primary" @click="more">
              <svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>
              <span>{{ text.more }}</span>
            </button>
            <button type="button" class="btn btn--ghost" @click="picker.restart()">{{ text.restart }}</button>
          </div>
        </div>

        <div class="results__answers rise rise-3">
          <button
            v-for="(c, i) in answerChips"
            :key="c.key"
            type="button"
            class="chip results__answer"
            @click="picker.edit(i)"
          >
            <span class="muted">{{ c.code }}</span>{{ c.label }}
            <svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>
          </button>
        </div>

        <Transition name="swap" mode="out-in">
          <PickCard
            v-if="hero"
            :key="hero.id"
            class="results__hero"
            hero
            :item="hero"
            :type="type"
            :rank="1"
            :match="matchOf(hero)"
            :reason="reasonOf(hero)"
            :genres="genreNames(hero, 3)"
            :text="text"
            @react="(r) => onReact(hero, r)"
          />
        </Transition>

        <TransitionGroup name="swap" tag="div" class="results__grid">
          <PickCard
            v-for="(item, i) in rest"
            :key="item.id"
            :style="{ '--d': `${i * 60}ms` }"
            class="results__card"
            :item="item"
            :type="type"
            :rank="i + 2"
            :match="matchOf(item)"
            :reason="reasonOf(item)"
            :genres="genreNames(item, 2)"
            :text="text"
            @react="(r) => onReact(item, r)"
          />
        </TransitionGroup>
      </section>

      <!-- ===== taste profile ===== -->
      <aside v-if="picker.step < 0 || picker.isResults" class="taste rise rise-4">
        <div class="taste__head">
          <div>
            <span class="mono muted">PROFILE · LOCAL</span>
            <h3 class="h3">{{ text.profile }}</h3>
          </div>
          <div class="taste__stats mono">
            <span><b>{{ counts.like }}</b> {{ text.like }}</span>
            <span><b>{{ counts.seen }}</b> {{ text.seen }}</span>
            <span><b>{{ counts.nope }}</b> {{ text.nope }}</span>
            <span><b>{{ favorites.count }}</b> {{ settings.t('favorites') }}</span>
          </div>
        </div>

        <div v-if="topGenres.length" class="taste__bars">
          <div v-for="g in topGenres" :key="g.id" class="taste__bar">
            <span>{{ g.name }}</span>
            <i><b :style="{ width: `${g.pct}%` }"></b></i>
          </div>
        </div>
        <p v-else class="taste__empty">{{ text.profileEmpty }}</p>

        <div class="taste__actions">
          <button type="button" class="btn btn--ghost btn--sm" @click="exportProfile">
            <svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>
            {{ text.exportBtn }}
          </button>
          <label class="btn btn--ghost btn--sm">
            <svg viewBox="0 0 24 24"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>
            {{ text.importBtn }}
            <input type="file" accept="application/json,.json" hidden @change="importProfile">
          </label>
          <button v-if="taste.count" type="button" class="btn btn--ghost btn--sm taste__reset" @click="resetProfile">{{ text.reset }}</button>
          <Transition name="q"><span v-if="notice" class="mono taste__notice">{{ notice }}</span></Transition>
        </div>
      </aside>
    </div>
  </main>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useSettings } from '@/stores/settings.js'
import { usePopular } from '@/stores/popular.js'
import { useFavorites } from '@/stores/favorites.js'
import { useTaste } from '@/stores/taste.js'
import { usePicker } from '@/stores/picker.js'
import { STEPS, MOODS, pickText } from '@/data/picker.js'
import PickCard from '@/components/Picker/PickCard.vue'

const settings = useSettings()
const popular = usePopular()
const favorites = useFavorites()
const taste = useTaste()
const picker = usePicker()

const lang = computed(() => (settings.lang.startsWith('ru') ? 'ru' : 'en'))
const text = computed(() => pickText[lang.value])
const L = (o) => (o ? o[lang.value] || o.en : '')
const fill = (s, x) => s.replace('{x}', x)

const current = computed(() => STEPS[Math.min(Math.max(picker.step, 0), STEPS.length - 1)])
const options = computed(() => current.value.options(picker.answers))
const type = computed(() => picker.answers.type || 'movie')

const answerChips = computed(() => STEPS.map((s) => {
  const o = s.options(picker.answers).find((x) => x.value === picker.answers[s.key])
  return { key: s.key, code: s.code, label: o ? L(o.label) : '—' }
}))

const hero = computed(() => picker.results[0])
const rest = computed(() => picker.results.slice(1))

/* ---------- genres ---------- */
const genreMap = computed(() => {
  const m = {}
  ;[...popular.genresMovie, ...popular.genresTv].forEach((g) => { if (!m[g.id]) m[g.id] = g.name })
  return m
})
const genreNames = (c, n) => (c.genre_ids || []).map((g) => genreMap.value[g]).filter(Boolean).slice(0, n)

/* ---------- match + reason ---------- */
const matchOf = (c) => Math.round(Math.min(99, Math.max(52, 48 + 58 * c.score.total)))

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n))

const reasonOf = (c) => {
  const t = text.value
  if (c.seeds?.length) return fill(t.because, c.seeds[0])
  if (c.score.tasteFit > 0.55) {
    const best = [...(c.genre_ids || [])].sort((a, b) => (taste.genreWeights[b] || 0) - (taste.genreWeights[a] || 0))[0]
    if (genreMap.value[best]) return fill(t.taste, genreMap.value[best].toLowerCase())
  }
  if (picker.answers.vibe === 'gems' && c.vote_average >= 7.2) return `${t.gem} · ★ ${c.vote_average.toFixed(1)}`
  if (c.score.mood >= 0.85) return fill(t.moodFit, L(MOODS[picker.answers.mood]?.label))
  if (c.vote_count >= 5000) return fill(t.hit, compact(c.vote_count))
  return fill(t.topRated, Number(c.vote_average).toFixed(1))
}

/* ---------- actions ---------- */
const onReact = (item, r) => {
  const wasActive = taste.reactionOf(type.value, item.id) === r
  taste.react(item, type.value, r)
  if (!wasActive && (r === 'seen' || r === 'nope')) picker.replace(item.id)
}

const more = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  picker.run({ more: true })
}

/* ---------- profile ---------- */
const counts = computed(() => {
  const c = { like: 0, seen: 0, nope: 0 }
  taste.list.forEach((x) => { c[x.r] = (c[x.r] || 0) + 1 })
  return c
})

const topGenres = computed(() => {
  const entries = Object.entries(taste.genreWeights).filter(([id, v]) => v > 0 && genreMap.value[id])
  const max = Math.max(...entries.map(([, v]) => v), 1)
  return entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, v]) => ({ id, name: genreMap.value[id], pct: Math.max(8, Math.round((v / max) * 100)) }))
})

const notice = ref('')
let noticeTimer = 0
const flash = (msg) => {
  notice.value = msg
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 3000)
}

const exportProfile = () => {
  const blob = new Blob([taste.exportJson()], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `ciniphile-taste-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

const importProfile = async (e) => {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  try {
    flash(taste.importJson(await file.text()) ? text.value.imported : text.value.importError)
  } catch {
    flash(text.value.importError)
  }
}

const resetProfile = () => {
  if (window.confirm(text.value.resetConfirm)) taste.reset()
}

/* ---------- keyboard ---------- */
const onKey = (e) => {
  if (picker.step < 0 || picker.isResults || e.target.closest?.('input, textarea')) return
  const n = Number(e.key)
  if (n >= 1 && n <= options.value.length) {
    picker.answer(current.value.key, options.value[n - 1].value)
  } else if (e.key === 'ArrowLeft' || e.key === 'Backspace' || (e.key === 'Escape' && picker.editing)) {
    picker.back()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (!popular.genresMovie.length) popular.getGenres('movie')
  if (!popular.genresTv.length) popular.getGenres('tv')
  // Language switched while results were open: fetch them again in the new language.
  if (picker.isResults && picker.status !== 'loading' && picker.resultsLang && picker.resultsLang !== settings.lang) picker.run()
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(noticeTimer)
})
</script>

<style lang="scss" scoped>
.pick {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(ellipse 60% 50% at 85% 10%, rgba(43, 76, 255, .16), transparent 70%),
    radial-gradient(ellipse 50% 40% at 0% 60%, rgba(255, 42, 61, .1), transparent 70%);

  &__bg {
    position: absolute;
    top: calc(var(--nav-h) + 10px);
    right: -0.04em;
    font-family: var(--f-display);
    font-weight: 900;
    font-size: clamp(120px, 26vw, 420px);
    line-height: .8;
    letter-spacing: -0.07em;
    color: transparent;
    -webkit-text-stroke: 1px rgba(255, 255, 255, .05);
    pointer-events: none;
    user-select: none;
  }

  .wrap { position: relative; }
}

/* ---------- intro ---------- */
.intro {
  display: grid;
  grid-template-columns: 1.2fr .8fr;
  gap: clamp(32px, 6vw, 96px);
  align-items: end;
  min-height: 52vh;
  padding-bottom: clamp(40px, 6vw, 80px);

  &__main {
    display: grid;
    gap: 24px;
    justify-items: start;
  }

  &__cta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px;
    margin-top: 8px;
  }

  &__personal i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--green);
    box-shadow: 0 0 8px var(--green);
    animation: blink 1.6s infinite;
  }

  &__steps {
    display: grid;
    border-top: 1px solid var(--line);

    li {
      display: flex;
      align-items: baseline;
      gap: 18px;
      padding: 14px 0;
      border-bottom: 1px solid var(--line);
      transition: padding .4s var(--ease);

      &:hover { padding-left: 10px; }
    }

    .mono { color: var(--neon); font-size: 11px; }

    b {
      font-family: var(--f-display);
      font-weight: 700;
      font-size: clamp(16px, 1.4vw, 20px);
      letter-spacing: -0.02em;
    }
  }
}

/* ---------- quiz ---------- */
.quiz {
  min-height: 60vh;

  &__top {
    display: grid;
    gap: 16px;
    margin-bottom: clamp(28px, 4vw, 48px);
  }

  &__progress {
    display: grid;
    grid-auto-flow: column;
    gap: 6px;

    i {
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, .08);
      transform: skew(-20deg);
      transition: background .4s, box-shadow .4s;

      &.is-done { background: var(--text-2); }

      &.is-now {
        background: var(--neon);
        box-shadow: 0 0 12px var(--neon);
      }
    }
  }

  &__nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 42px;

    b { color: var(--text); font-weight: 600; }
  }

  &__back svg { transform: none !important; }

  &__title { margin-bottom: clamp(24px, 3.5vw, 44px); }

  &__options {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;

    &--2 { grid-template-columns: repeat(2, 1fr); }
    &--3 { grid-template-columns: repeat(3, 1fr); }
  }

  &__keys { margin-top: 24px; font-size: 10px; }
}

.opt {
  position: relative;
  display: grid;
  align-content: start;
  gap: 8px;
  min-height: 150px;
  padding: 22px 22px 52px;
  text-align: left;
  border: 1px solid var(--line-2);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, .025);
  overflow: hidden;
  isolation: isolate;
  transition: border-color .35s, background .35s, transform .45s var(--ease), box-shadow .35s;
  animation: rise .7s var(--ease) backwards;
  animation-delay: calc(var(--i) * 45ms);

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background: radial-gradient(circle at 0% 0%, rgba(255, 42, 61, .25), transparent 60%);
    opacity: 0;
    transition: opacity .35s;
  }

  &__key {
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    border: 1px solid var(--line-2);
    border-radius: 7px;
    font-size: 11px;
    color: var(--muted);
    transition: background .3s, color .3s, border-color .3s;
  }

  &__label {
    margin-top: 10px;
    font-family: var(--f-display);
    font-weight: 800;
    font-size: clamp(18px, 1.7vw, 24px);
    line-height: 1.08;
    letter-spacing: -0.03em;
  }

  &__hint { color: var(--muted); font-size: 14px; line-height: 1.4; }

  &__arrow {
    position: absolute;
    right: 20px;
    bottom: 18px;
    width: 22px;
    height: 22px;
    fill: none;
    stroke: var(--neon);
    stroke-width: 2;
    opacity: 0;
    transform: translateX(-8px);
    transition: opacity .3s, transform .4s var(--ease);
  }

  &:hover, &.is-active {
    border-color: var(--neon);
    transform: translateY(-3px);
    box-shadow: 0 18px 50px -24px rgba(255, 42, 61, .7);

    &::before { opacity: 1; }
    .opt__arrow { opacity: 1; transform: none; }
    .opt__key { background: var(--neon); border-color: var(--neon); color: #fff; }
  }

  &.is-active { background: var(--neon-soft); }
}

.q-enter-active, .q-leave-active { transition: opacity .3s var(--ease), transform .4s var(--ease); }
.q-enter-from { opacity: 0; transform: translateX(40px); }
.q-leave-to { opacity: 0; transform: translateX(-40px); }

/* ---------- loading ---------- */
.scan {
  min-height: 60vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 28px;
  text-align: center;

  &__radar {
    position: relative;
    width: 120px;
    height: 120px;

    i {
      position: absolute;
      inset: 0;
      border: 1px solid var(--neon);
      border-radius: 50%;
      animation: ping 2.1s var(--ease) infinite;

      &:nth-child(2) { animation-delay: .7s; border-color: var(--yellow); }
      &:nth-child(3) { animation-delay: 1.4s; border-color: var(--blue); }
    }

    &::after {
      content: "";
      position: absolute;
      inset: 44%;
      border-radius: 50%;
      background: var(--neon);
      box-shadow: 0 0 24px var(--neon);
    }
  }

  &__dots i {
    font-style: normal;
    color: var(--neon);
    animation: blink 1.2s infinite;

    &:nth-child(2) { animation-delay: .2s; }
    &:nth-child(3) { animation-delay: .4s; }
  }

  &__chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;

    .chip {
      animation: lit 1.8s var(--ease) infinite;
      animation-delay: calc(var(--i) * 150ms);
    }
  }
}

@keyframes ping {
  from { transform: scale(.2); opacity: 1; }
  to { transform: scale(1.4); opacity: 0; }
}

@keyframes lit {
  0%, 100% { border-color: var(--line-2); color: var(--text-2); }
  30% { border-color: var(--neon); color: #fff; box-shadow: 0 0 14px rgba(255, 42, 61, .4); }
}

/* ---------- results ---------- */
.results {
  &__head { align-items: flex-end; }

  &__count {
    color: var(--neon);
    font-family: var(--f-display);
  }

  &__personal { color: var(--green); }
  &__relaxed { color: var(--yellow); }

  &__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__answers {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: clamp(20px, 3vw, 32px);
  }

  &__answer {
    gap: 8px;
    cursor: pointer;
    transition: border-color .25s, background .25s;

    svg {
      width: 12px;
      height: 12px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      opacity: .45;
      transition: opacity .25s, color .25s;
    }

    &:hover {
      border-color: var(--neon);
      background: var(--neon-soft);

      svg { opacity: 1; color: var(--neon); }
    }
  }

  &__hero { margin-bottom: clamp(14px, 1.6vw, 24px); animation: rise .9s var(--ease) backwards .15s; }

  &__grid {
    position: relative;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: clamp(14px, 1.6vw, 24px);
  }

  &__card {
    animation: rise .8s var(--ease) backwards;
    animation-delay: var(--d);
  }
}

.swap-enter-active { transition: opacity .5s var(--ease), transform .6s var(--ease); }
.swap-leave-active { transition: opacity .3s var(--ease), transform .3s var(--ease); }
.swap-enter-from { opacity: 0; transform: translateY(20px) scale(.97); }
.swap-leave-to { opacity: 0; transform: scale(.94); }
.swap-move { transition: transform .5s var(--ease); }

/* ---------- taste profile ---------- */
.taste {
  margin-top: clamp(48px, 6vw, 88px);
  padding: clamp(22px, 3vw, 36px);
  border: 1px solid var(--line-2);
  border-left: 3px solid var(--blue);
  border-radius: var(--radius);
  background: var(--bg-2);
  display: grid;
  gap: 24px;

  &__head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 16px;

    .h3 { margin-top: 6px; }
  }

  &__stats {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 20px;
    color: var(--muted);
    font-size: 11px;

    b {
      color: var(--text);
      font-family: var(--f-display);
      font-size: 15px;
      margin-right: 4px;
    }
  }

  &__bars {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 14px 32px;
  }

  &__bar {
    display: grid;
    grid-template-columns: 120px 1fr;
    align-items: center;
    gap: 14px;
    font-size: 14px;
    font-weight: 600;

    span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    i {
      height: 6px;
      border-radius: 3px;
      background: rgba(255, 255, 255, .06);
      overflow: hidden;
    }

    b {
      display: block;
      height: 100%;
      border-radius: 3px;
      background: linear-gradient(90deg, var(--blue), var(--neon));
      transition: width .8s var(--ease);
    }
  }

  &__empty { color: var(--text-2); max-width: 70ch; }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;

    label { cursor: pointer; }
  }

  &__reset:hover { border-color: var(--neon); color: var(--neon); }
  &__notice { color: var(--green); font-size: 11px; }
}

/* ---------- responsive ---------- */
@media (max-width: 1200px) {
  .results__grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 1000px) {
  .intro { grid-template-columns: 1fr; min-height: 0; }
  .quiz__options, .quiz__options--3 { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 760px) {
  .results__grid { grid-template-columns: 1fr; }
  .results__head { align-items: flex-start; }
}

@media (max-width: 520px) {
  .quiz__options, .quiz__options--2, .quiz__options--3 { grid-template-columns: 1fr; }
  .opt { min-height: 0; padding: 16px 18px; grid-template-columns: auto 1fr; column-gap: 14px; }
  .opt__key { grid-row: span 2; align-self: center; }
  .opt__label { margin-top: 0; }
  .opt__arrow { display: none; }
  .taste__bar { grid-template-columns: 100px 1fr; }
}
</style>
