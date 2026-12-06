/**
 * Picker wizard config: questions, answers and how each answer maps to TMDB.
 *
 * TMDB genre ids
 *   movie: 28 Action, 12 Adventure, 16 Animation, 35 Comedy, 80 Crime, 99 Documentary,
 *          18 Drama, 10751 Family, 14 Fantasy, 36 History, 27 Horror, 10402 Music,
 *          9648 Mystery, 10749 Romance, 878 Sci-Fi, 53 Thriller, 10752 War, 37 Western
 *   tv:    10759 Action & Adventure, 16 Animation, 35 Comedy, 80 Crime, 99 Documentary,
 *          18 Drama, 10751 Family, 10762 Kids, 9648 Mystery, 10765 Sci-Fi & Fantasy,
 *          10768 War & Politics, 37 Western
 */

// `w`  = genre weights for scoring; strong ones (>= .5) go into `with_genres` (OR).
//        Negative weights push away titles that only carry the genre as a side tag
//        (a crime thriller tagged "comedy" is not what "Laugh" means).
// `no` = genres that must not appear.
// `kw` = TMDB keyword ids (OR); used instead of genres where TMDB has no genre (horror serials).
export const MOODS = {
  laugh: {
    label: { ru: 'Посмеяться', en: 'Laugh' },
    hint: { ru: 'Лёгкое, смешное, без драмы', en: 'Light, funny, no heavy drama' },
    movie: { w: { 35: 1, 10751: 0.3, 16: 0.3, 10749: 0.25, 80: -0.5, 53: -0.5, 18: -0.3, 9648: -0.3 }, no: [27, 10752] },
    tv: { w: { 35: 1, 16: 0.3, 10751: 0.2, 80: -0.5, 9648: -0.4, 18: -0.3 }, no: [10768] }
  },
  adrenaline: {
    label: { ru: 'Адреналин', en: 'Adrenaline' },
    hint: { ru: 'Погони, драки, эпик', en: 'Chases, fights, spectacle' },
    movie: { w: { 28: 1, 12: 0.7, 53: 0.4, 878: 0.3 }, no: [10749, 99] },
    tv: { w: { 10759: 1, 10765: 0.4, 80: 0.3 }, no: [99] }
  },
  tension: {
    label: { ru: 'Напряжение', en: 'Tension' },
    hint: { ru: 'Детективы, триллеры, загадки', en: 'Crime, thrillers, mysteries' },
    movie: { w: { 53: 1, 80: 0.8, 9648: 0.8, 18: 0.2 }, no: [16, 10751] },
    tv: { w: { 80: 1, 9648: 0.9, 18: 0.3 }, no: [16, 10751, 10762] }
  },
  mind: {
    label: { ru: 'Взорвать мозг', en: 'Mind-bending' },
    hint: { ru: 'Фантастика и сюжеты с twist-ом', en: 'Sci-fi and big twists' },
    movie: { w: { 878: 1, 9648: 0.7, 53: 0.4, 14: 0.3 }, no: [10751, 10402] },
    tv: { w: { 10765: 1, 9648: 0.7, 18: 0.3 }, no: [10762] }
  },
  feel: {
    label: { ru: 'Прочувствовать', en: 'Feel deeply' },
    hint: { ru: 'Драмы и истории о людях', en: 'Dramas and human stories' },
    movie: { w: { 18: 1, 10749: 0.5, 36: 0.4, 10402: 0.3 }, no: [27, 28] },
    tv: { w: { 18: 1, 10768: 0.3 }, no: [10762, 16] }
  },
  scary: {
    label: { ru: 'Пощекотать нервы', en: 'Get scared' },
    hint: { ru: 'Хоррор и мрачная атмосфера', en: 'Horror and dark vibes' },
    movie: { w: { 27: 1, 53: 0.5, 9648: 0.4 }, no: [10751, 16, 35] },
    // horror, supernatural horror, supernatural, ghost
    tv: { w: { 9648: 1, 10765: 0.8, 18: 0.4, 80: 0.2 }, no: [10751, 10762, 35], kw: [315058, 256183, 6152, 162846] }
  },
  cozy: {
    label: { ru: 'Уютный вечер', en: 'Cozy night' },
    hint: { ru: 'Тёплое, доброе, для всех', en: 'Warm and kind, for everyone' },
    movie: { w: { 10751: 1, 16: 0.8, 35: 0.5, 14: 0.4, 12: 0.3, 18: -0.2 }, no: [27, 53, 80, 10752] },
    tv: { w: { 10751: 1, 16: 0.8, 35: 0.5 }, no: [80, 9648] }
  },
  real: {
    label: { ru: 'Реальные истории', en: 'True stories' },
    hint: { ru: 'Документалки, история, война', en: 'Docs, history, war' },
    movie: { w: { 99: 1, 36: 0.9, 10752: 0.6, 18: 0.2 }, no: [16, 14, 878] },
    tv: { w: { 99: 1, 10768: 0.7 }, no: [16, 10765] }
  }
}

export const COMPANY = {
  solo: {
    label: { ru: 'Один', en: 'Solo' },
    hint: { ru: 'Только я и экран', en: 'Just me and the screen' },
    w: {}, no: []
  },
  date: {
    label: { ru: 'Вдвоём', en: 'Date night' },
    hint: { ru: 'С парой', en: 'With a partner' },
    w: { 10749: 0.5, 35: 0.2, 18: 0.15 }, no: [99]
  },
  friends: {
    label: { ru: 'С друзьями', en: 'Friends' },
    hint: { ru: 'Обсудить после', en: 'Something to talk about' },
    w: { 35: 0.3, 28: 0.3, 10759: 0.3, 27: 0.2 }, no: []
  },
  family: {
    label: { ru: 'С семьёй', en: 'Family' },
    hint: { ru: 'Можно с детьми', en: 'Kid-friendly' },
    w: { 10751: 0.6, 16: 0.4, 12: 0.3 }, no: [27, 53, 80, 10752]
  }
}

// Movies: total runtime. Serials: episode length.
export const LENGTH = {
  movie: {
    short: { label: { ru: 'До 1,5 часов', en: 'Under 90 min' }, hint: { ru: 'Быстро и без воды', en: 'Quick and tight' }, gte: 60, lte: 100 },
    normal: { label: { ru: 'Около 2 часов', en: 'About 2 hours' }, hint: { ru: 'Классический вечер', en: 'A classic evening' }, gte: 90, lte: 140 },
    long: { label: { ru: 'Хоть 3 часа', en: 'Epic length' }, hint: { ru: 'Готов погрузиться', en: 'Ready to dive in' }, gte: 130, lte: null },
    any: { label: { ru: 'Неважно', en: 'Doesn\'t matter' }, hint: { ru: 'Любая длина', en: 'Any length' }, gte: 60, lte: null }
  },
  tv: {
    short: { label: { ru: 'Короткие серии', en: 'Short episodes' }, hint: { ru: 'До 30 минут', en: 'Up to 30 min' }, gte: 10, lte: 35 },
    normal: { label: { ru: 'Около часа', en: 'About an hour' }, hint: { ru: 'Серии по 40–60 минут', en: '40–60 min episodes' }, gte: 35, lte: 70 },
    any: { label: { ru: 'Неважно', en: 'Doesn\'t matter' }, hint: { ru: 'Любая длина серий', en: 'Any episode length' }, gte: null, lte: null }
  }
}

const thisYear = new Date().getFullYear()

export const ERA = {
  fresh: { label: { ru: 'Свежее', en: 'Fresh' }, hint: { ru: `${thisYear - 3}–${thisYear}`, en: `${thisYear - 3}–${thisYear}` }, from: thisYear - 3, to: null },
  modern: { label: { ru: 'Современное', en: 'Modern' }, hint: { ru: '2000-е и позже', en: '2000s and later' }, from: 2000, to: null },
  classic: { label: { ru: 'Классика', en: 'Classics' }, hint: { ru: 'До 2000 года', en: 'Before 2000' }, from: null, to: 1999 },
  any: { label: { ru: 'Любое время', en: 'Any era' }, hint: { ru: 'Без ограничений', en: 'No limits' }, from: null, to: null }
}

export const VIBE = {
  hits: { label: { ru: 'Проверенные хиты', en: 'Proven hits' }, hint: { ru: 'Что смотрел весь мир', en: 'What the world watched' }, minVotes: 1500, maxVotes: null },
  gems: { label: { ru: 'Скрытые жемчужины', en: 'Hidden gems' }, hint: { ru: 'Высокий рейтинг, мало кто знает', en: 'Great but under the radar' }, minVotes: 80, maxVotes: 1500 },
  mix: { label: { ru: 'Микс', en: 'Mix' }, hint: { ru: 'И то, и другое', en: 'A bit of both' }, minVotes: 150, maxVotes: null }
}

export const TYPES = {
  movie: { label: { ru: 'Фильм', en: 'Film' }, hint: { ru: 'Один вечер — одна история', en: 'One night, one story' } },
  tv: { label: { ru: 'Сериал', en: 'Serial' }, hint: { ru: 'Залипнуть на несколько вечеров', en: 'Binge for days' } }
}

const toOptions = (obj) => Object.entries(obj).map(([value, o]) => ({ value, ...o }))

/** Steps of the wizard. `options(answers)` lets a step depend on earlier answers. */
export const STEPS = [
  {
    key: 'type',
    code: 'Q1',
    title: { ru: 'Что будем <em>смотреть?</em>', en: 'What are we <em>watching?</em>' },
    options: () => toOptions(TYPES)
  },
  {
    key: 'mood',
    code: 'Q2',
    title: { ru: 'Какое <em>настроение?</em>', en: 'What\'s the <em>mood?</em>' },
    options: () => toOptions(MOODS)
  },
  {
    key: 'company',
    code: 'Q3',
    title: { ru: 'С кем <em>смотришь?</em>', en: 'Who\'s <em>watching?</em>' },
    options: () => toOptions(COMPANY)
  },
  {
    key: 'length',
    code: 'Q4',
    title: { ru: 'Сколько есть <em>времени?</em>', en: 'How much <em>time?</em>' },
    options: (a) => toOptions(LENGTH[a.type || 'movie'])
  },
  {
    key: 'era',
    code: 'Q5',
    title: { ru: 'Из какого <em>времени?</em>', en: 'From which <em>era?</em>' },
    options: () => toOptions(ERA)
  },
  {
    key: 'vibe',
    code: 'Q6',
    title: { ru: 'Хиты или <em>находки?</em>', en: 'Hits or <em>finds?</em>' },
    options: () => toOptions(VIBE)
  }
]

export const pickText = {
  ru: {
    sector: 'Подбор',
    title: 'Что <em>посмотреть?</em>',
    lead: 'Шесть быстрых вопросов — и десять тайтлов, подобранных под настроение и ваш вкус. Чем больше реакций, тем точнее подбор.',
    start: 'Начать подбор',
    back: 'Назад',
    step: 'Вопрос',
    keysHint: 'Клавиши 1–8 — выбор, ← — назад',
    loading: 'Подбираем',
    analyzed: 'проанализировано',
    titles: 'тайтлов',
    resultsTitle: 'Ваши <em>10.</em>',
    more: 'Другие 10',
    restart: 'Пройти заново',
    match: 'совпадение',
    like: 'Нравится',
    seen: 'Смотрел',
    nope: 'Не то',
    because: 'Похож на «{x}»',
    taste: 'В вашем вкусе: {x}',
    gem: 'Скрытая жемчужина',
    hit: 'Хит: {x} оценок',
    moodFit: 'Точно под «{x}»',
    topRated: 'Рейтинг {x}',
    empty: 'Под такие условия ничего не нашлось. Попробуйте ослабить фильтры — например, «Любое время» или «Микс».',
    error: 'Не удалось связаться с TMDB. Проверьте интернет или VPN и попробуйте снова.',
    profile: 'Профиль вкуса',
    profileEmpty: 'Пока пусто. Отмечайте «Нравится», «Смотрел» и «Не то» под рекомендациями и добавляйте в избранное — профиль соберётся сам.',
    reactions: 'реакций',
    exportBtn: 'Экспорт',
    importBtn: 'Импорт',
    reset: 'Сбросить',
    resetConfirm: 'Сбросить профиль вкуса? Избранное останется.',
    imported: 'Профиль импортирован',
    importError: 'Не удалось прочитать файл',
    personal: 'Учитывает ваш вкус',
    relaxed: 'Точных совпадений мало — часть условий ослаблена',
    ctaLabel: 'Не знаешь, что посмотреть?',
    ctaTitle: '6 вопросов. <em>10 тайтлов.</em>',
    ctaText: 'Подбор под настроение, компанию и время — и он учится на ваших реакциях.'
  },
  en: {
    sector: 'Picker',
    title: 'What to <em>watch?</em>',
    lead: 'Six quick questions — ten titles picked for your mood and your taste. The more you react, the sharper it gets.',
    start: 'Start',
    back: 'Back',
    step: 'Question',
    keysHint: 'Keys 1–8 to pick, ← to go back',
    loading: 'Picking',
    analyzed: 'analyzed',
    titles: 'titles',
    resultsTitle: 'Your <em>10.</em>',
    more: 'Another 10',
    restart: 'Start over',
    match: 'match',
    like: 'Like',
    seen: 'Seen it',
    nope: 'Not for me',
    because: 'Like «{x}»',
    taste: 'Your taste: {x}',
    gem: 'Hidden gem',
    hit: 'Hit: {x} votes',
    moodFit: 'Spot on for «{x}»',
    topRated: 'Rated {x}',
    empty: 'Nothing matches these answers. Try loosening them — e.g. "Any era" or "Mix".',
    error: 'Could not reach TMDB. Check your connection or VPN and try again.',
    profile: 'Taste profile',
    profileEmpty: 'Empty for now. Hit "Like", "Seen it" and "Not for me" under picks and add favorites — the profile builds itself.',
    reactions: 'reactions',
    exportBtn: 'Export',
    importBtn: 'Import',
    reset: 'Reset',
    resetConfirm: 'Reset your taste profile? Favorites stay.',
    imported: 'Profile imported',
    importError: 'Could not read the file',
    personal: 'Uses your taste',
    relaxed: 'Few exact matches — some answers were loosened',
    ctaLabel: 'Not sure what to watch?',
    ctaTitle: '6 questions. <em>10 titles.</em>',
    ctaText: 'Picked for your mood, company and time — and it learns from your reactions.'
  }
}
