<template>
  <article class="pc" :class="{ 'pc--hero': hero }" :style="{ '--match': `${match}%` }">
    <router-link :to="link" class="pc__visual" :aria-label="title">
      <img
        v-if="hero"
        class="pc__backdrop"
        :src="getImageUrl(item.backdrop_path || item.poster_path, 'w1280')"
        alt=""
      >
      <img
        class="pc__poster"
        v-lazy="getImageUrl(item.poster_path || item.backdrop_path, 'w500')"
        :alt="title"
      >
      <span class="pc__rank" aria-hidden="true">{{ String(rank).padStart(2, '0') }}</span>
      <span v-if="item.vote_average" class="chip chip--rating pc__rating">★ {{ Number(item.vote_average).toFixed(1) }}</span>
    </router-link>

    <div class="pc__body">
      <p class="pc__meta mono">
        <span v-if="year">{{ year }}</span>
        <span v-for="g in genres" :key="g">{{ g }}</span>
      </p>

      <router-link :to="link" class="pc__title">{{ title }}</router-link>

      <p class="pc__reason">
        <i aria-hidden="true"></i>
        <span>{{ reason }}</span>
      </p>

      <p v-if="hero && item.overview" class="pc__overview">{{ item.overview }}</p>

      <div class="pc__match">
        <div class="pc__bar"><span></span></div>
        <span class="mono"><b>{{ match }}%</b> {{ text.match }}</span>
      </div>

      <div class="pc__actions">
        <button
          type="button"
          class="pc__act pc__act--like"
          :class="{ 'is-active': reaction === 'like' }"
          :aria-pressed="reaction === 'like'"
          @click="emit('react', 'like')"
        >
          <svg viewBox="0 0 24 24"><path d="M7 11v9H4v-9zM7 11l4-8a2.5 2.5 0 0 1 3 2.6L13.5 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7"/></svg>
          <span>{{ text.like }}</span>
        </button>
        <button type="button" class="pc__act" @click="emit('react', 'seen')">
          <svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>
          <span>{{ text.seen }}</span>
        </button>
        <button type="button" class="pc__act pc__act--nope" @click="emit('react', 'nope')">
          <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
          <span>{{ text.nope }}</span>
        </button>
        <button
          type="button"
          class="pc__act pc__act--fav"
          :class="{ 'is-active': isFav }"
          :aria-label="isFav ? settings.t('removeFromFavorites') : settings.t('addToFavorites')"
          :title="isFav ? settings.t('removeFromFavorites') : settings.t('addToFavorites')"
          @click="favorites.toggleFavorite(item, type)"
        >
          <svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { getImageUrl, getYear } from '@/apiUrl.js'
import { useFavorites } from '@/stores/favorites.js'
import { useSettings } from '@/stores/settings.js'
import { useTaste } from '@/stores/taste.js'

const props = defineProps({
  item: { type: Object, required: true },
  type: { type: String, required: true },
  rank: { type: Number, required: true },
  match: { type: Number, required: true },
  reason: { type: String, default: '' },
  genres: { type: Array, default: () => [] },
  text: { type: Object, required: true },
  hero: Boolean
})

const emit = defineEmits(['react'])

const settings = useSettings()
const favorites = useFavorites()
const taste = useTaste()

const link = computed(() => `/${props.type}/${props.item.id}`)
const title = computed(() => props.item.title || props.item.name)
const year = computed(() => getYear(props.item))
const isFav = computed(() => favorites.isFavorite(props.type, props.item.id))
const reaction = computed(() => taste.reactionOf(props.type, props.item.id))
</script>

<style lang="scss" scoped>
.pc {
  position: relative;
  display: grid;
  grid-template-columns: minmax(110px, 36%) 1fr;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--bg-2);
  overflow: hidden;
  isolation: isolate;
  transition: border-color .4s, transform .5s var(--ease), box-shadow .4s;

  &:hover {
    border-color: rgba(255, 42, 61, .5);
    transform: translateY(-4px);
    box-shadow: 0 24px 60px -30px rgba(255, 42, 61, .5);
  }

  &__visual {
    position: relative;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    background: var(--bg-3);

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(5, 5, 6, .55), transparent 35%, transparent 70%, rgba(5, 5, 6, .6));
      pointer-events: none;
    }
  }

  &__poster {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform .8s var(--ease);
  }

  &:hover &__poster { transform: scale(1.06); }

  &__rank {
    position: absolute;
    top: 8px;
    left: 12px;
    z-index: 2;
    font-family: var(--f-display);
    font-weight: 900;
    font-size: 40px;
    line-height: 1;
    letter-spacing: -0.06em;
    color: transparent;
    -webkit-text-stroke: 1.5px #fff;
    text-shadow: 0 4px 24px rgba(0, 0, 0, .6);
  }

  &__rating {
    position: absolute;
    left: 10px;
    bottom: 10px;
    z-index: 2;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 18px 18px 16px;
    min-width: 0;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    color: var(--muted);
    font-size: 10px;

    span + span::before {
      content: "·";
      margin-right: 10px;
      color: var(--neon);
    }
  }

  &__title {
    font-family: var(--f-display);
    font-weight: 800;
    font-size: clamp(16px, 1.25vw, 19px);
    line-height: 1.15;
    letter-spacing: -0.03em;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    transition: color .3s;

    &:hover { color: var(--neon); }
  }

  &__reason {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.35;
    color: var(--text-2);

    i {
      flex: none;
      width: 3px;
      height: 16px;
      margin-top: 1px;
      border-radius: 2px;
      background: var(--yellow);
      box-shadow: 0 0 10px rgba(255, 212, 0, .5);
      transform: skew(-14deg);
    }
  }

  &__overview {
    color: var(--text-2);
    font-size: 15px;
    max-width: 62ch;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__match {
    margin-top: auto;
    display: grid;
    gap: 6px;

    .mono { font-size: 10px; color: var(--muted); }
    b { color: var(--text); font-weight: 600; }
  }

  &__bar {
    height: 3px;
    border-radius: 3px;
    background: rgba(255, 255, 255, .07);
    overflow: hidden;

    span {
      display: block;
      height: 100%;
      width: var(--match);
      background: linear-gradient(90deg, var(--blue), var(--yellow), var(--neon));
      box-shadow: 0 0 10px rgba(255, 42, 61, .6);
      transform-origin: 0 50%;
      animation: fill 1.1s var(--ease) both .2s;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__act {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 11px;
    border: 1px solid var(--line-2);
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    color: var(--text-2);
    transition: border-color .25s, background .25s, color .25s, transform .25s var(--ease);

    svg {
      width: 14px;
      height: 14px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    &:hover { border-color: var(--text); color: var(--text); }
    &:active { transform: scale(.94); }

    &--like.is-active {
      border-color: var(--green);
      background: rgba(34, 229, 122, .14);
      color: var(--green);
    }

    &--nope:hover { border-color: var(--neon); color: var(--neon); }

    &--fav {
      width: 32px;
      padding: 0;
      justify-content: center;

      &.is-active {
        background: var(--neon);
        border-color: var(--neon);
        color: #fff;
        box-shadow: 0 0 14px rgba(255, 42, 61, .55);

        svg { fill: #fff; }
      }
    }
  }

  /* ---------- #1 : full-width hero ---------- */
  &--hero {
    grid-template-columns: 1fr;
    min-height: clamp(380px, 38vw, 520px);
    border-color: rgba(255, 42, 61, .35);

    .pc__visual {
      position: absolute;
      inset: 0;
      aspect-ratio: auto;
      z-index: -1;

      &::after {
        background:
          linear-gradient(90deg, rgba(5, 5, 6, .97) 0%, rgba(5, 5, 6, .82) 38%, rgba(5, 5, 6, .15) 75%),
          linear-gradient(0deg, rgba(5, 5, 6, .9), transparent 45%);
      }
    }

    .pc__poster { display: none; }

    .pc__backdrop {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 25%;
      transition: transform 1.2s var(--ease);
    }

    &:hover .pc__backdrop { transform: scale(1.03); }

    .pc__rank {
      top: auto;
      left: auto;
      right: clamp(16px, 3vw, 40px);
      bottom: -0.12em;
      font-size: clamp(120px, 18vw, 260px);
      -webkit-text-stroke: 2px rgba(255, 255, 255, .55);
    }

    .pc__rating {
      left: auto;
      bottom: auto;
      top: 18px;
      right: 18px;
    }

    .pc__body {
      justify-content: flex-end;
      gap: 14px;
      max-width: 640px;
      padding: clamp(24px, 4vw, 48px);
    }

    .pc__meta { font-size: 11px; }

    .pc__title {
      font-size: clamp(30px, 4vw, 60px);
      line-height: .98;
      letter-spacing: -0.045em;
    }

    .pc__reason { font-size: 15px; }
    .pc__match { margin-top: 4px; max-width: 360px; }
  }

  @media (max-width: 560px) {
    grid-template-columns: 110px 1fr;

    &__body { padding: 14px; gap: 8px; }
    &__rank { font-size: 30px; }
    &__act span { display: none; }
    &__act { width: 34px; padding: 0; justify-content: center; }

    &--hero {
      grid-template-columns: 1fr;

      .pc__visual::after {
        background: linear-gradient(0deg, rgba(5, 5, 6, .98) 25%, rgba(5, 5, 6, .55) 70%, rgba(5, 5, 6, .2));
      }
    }
  }
}

@keyframes fill { from { transform: scaleX(0); } }
</style>
