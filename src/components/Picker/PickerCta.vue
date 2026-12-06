<template>
  <section class="section pcta">
    <div class="wrap">
      <router-link to="/pick" class="pcta__box">
        <div class="pcta__text">
          <span class="mono pcta__label"><i></i>{{ text.ctaLabel }}</span>
          <h2 class="h2" v-html="text.ctaTitle"></h2>
          <p class="lead">{{ text.ctaText }}</p>
          <span class="btn btn--primary">
            <span>{{ text.start }}</span>
            <svg class="arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </span>
        </div>
        <ol class="pcta__steps mono" aria-hidden="true">
          <li v-for="(s, i) in STEPS" :key="s.key" :style="{ '--i': i }">
            <span>{{ s.code }}</span>
            <b>{{ s.options({ type: 'movie' }).map((o) => L(o.label)).slice(0, 3).join(' / ') }}</b>
          </li>
          <li class="pcta__out" :style="{ '--i': STEPS.length }"><span>→</span><b>10</b></li>
        </ol>
      </router-link>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useSettings } from '@/stores/settings.js'
import { STEPS, pickText } from '@/data/picker.js'

const settings = useSettings()
const lang = computed(() => (settings.lang.startsWith('ru') ? 'ru' : 'en'))
const text = computed(() => pickText[lang.value])
const L = (o) => o[lang.value] || o.en
</script>

<style lang="scss" scoped>
.pcta {
  padding-bottom: 0;

  &__box {
    position: relative;
    display: grid;
    grid-template-columns: 1.1fr .9fr;
    gap: clamp(28px, 5vw, 80px);
    align-items: center;
    padding: clamp(28px, 5vw, 72px);
    border: 1px solid var(--line-2);
    border-radius: calc(var(--radius) + 6px);
    background:
      radial-gradient(ellipse 70% 90% at 100% 0%, rgba(43, 76, 255, .22), transparent 60%),
      radial-gradient(ellipse 60% 80% at 0% 100%, rgba(255, 42, 61, .16), transparent 60%),
      var(--bg-2);
    overflow: hidden;
    isolation: isolate;
    transition: border-color .4s, box-shadow .4s;

    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: clamp(28px, 5vw, 72px);
      width: 120px;
      height: 3px;
      background: linear-gradient(90deg, var(--neon) 0 33%, var(--yellow) 0 66%, var(--blue) 0);
    }

    &:hover {
      border-color: rgba(255, 42, 61, .5);
      box-shadow: 0 30px 80px -40px rgba(255, 42, 61, .6);
    }

    &:hover .btn svg.arrow { transform: translateX(4px); }
  }

  &__text {
    display: grid;
    gap: 18px;
    justify-items: start;
  }

  &__label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--muted);

    i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--yellow);
      box-shadow: 0 0 8px var(--yellow);
      animation: blink 1.4s infinite;
    }
  }

  &__steps {
    display: grid;
    gap: 8px;

    li {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: rgba(5, 5, 6, .5);
      font-size: 11px;
      transition: border-color .4s, transform .5s var(--ease);
      transition-delay: calc(var(--i) * 40ms);
    }

    span { color: var(--neon); flex: none; width: 22px; }
    b { font-weight: 400; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  }

  &__box:hover &__steps li {
    border-color: var(--line-2);
    transform: translateX(-6px);
  }

  &__out {
    border-color: rgba(255, 42, 61, .4) !important;
    background: var(--neon-soft) !important;

    b {
      font-family: var(--f-display);
      font-weight: 900;
      font-size: 18px;
      color: #fff !important;
    }
  }

  @media (max-width: 900px) {
    &__box { grid-template-columns: 1fr; }
  }

  @media (max-width: 520px) {
    &__steps { display: none; }
  }
}
</style>
