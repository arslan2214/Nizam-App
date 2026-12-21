import type { CalculationMethod, NizamConfig, PoseKey, PrayerName, ExerciseDef } from '../types';

export const PRAYERS: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const CALC_METHODS: Record<
  CalculationMethod,
  { label: string; fajr: number; isha: number; ishaFixedMinutes?: number }
> = {
  karachi: { label: 'Karachi (18° / 18°)', fajr: 18, isha: 18 },
  mwl: { label: 'Muslim World League (18° / 17°)', fajr: 18, isha: 17 },
  isna: { label: 'ISNA (15° / 15°)', fajr: 15, isha: 15 },
  ummalqura: { label: 'Umm al-Qura (18.5° / 90m)', fajr: 18.5, isha: 18, ishaFixedMinutes: 90 },
  egypt: { label: 'Egyptian (19.5° / 17.5°)', fajr: 19.5, isha: 17.5 },
};

export const CITY_PRESETS: Array<{ city: string; lat: number; lon: number }> = [
  { city: 'Islamabad', lat: 33.6844, lon: 73.0479 },
  { city: 'Rawalpindi', lat: 33.5651, lon: 73.0169 },
  { city: 'Lahore', lat: 31.5204, lon: 74.3587 },
  { city: 'Karachi', lat: 24.8607, lon: 67.0011 },
  { city: 'Peshawar', lat: 34.0151, lon: 71.5249 },
  { city: 'Quetta', lat: 30.1798, lon: 66.975 },
  { city: 'Faisalabad', lat: 31.4504, lon: 73.135 },
  { city: 'Multan', lat: 30.1575, lon: 71.5249 },
  { city: 'Makkah', lat: 21.4225, lon: 39.8262 },
  { city: 'Madinah', lat: 24.4672, lon: 39.6112 },
  { city: 'Dubai', lat: 25.2048, lon: 55.2708 },
  { city: 'Istanbul', lat: 41.0082, lon: 28.9784 },
  { city: 'London', lat: 51.5072, lon: -0.1276 },
  { city: 'Toronto', lat: 43.6532, lon: -79.3832 },
  { city: 'Kuala Lumpur', lat: 3.139, lon: 101.6869 },
];

export const DEFAULT_FOODS: Array<[string, number]> = [
  ['Roti', 120],
  ['Paratha', 300],
  ['Naan', 310],
  ['Rice 1 plate', 300],
  ['Chicken biryani', 550],
  ['Chicken karahi', 400],
  ['Daal 1 bowl', 220],
  ['Chana 1 bowl', 270],
  ['Sabzi 1 bowl', 180],
  ['Beef qorma', 450],
  ['Nihari', 500],
  ['Haleem', 350],
  ['Samosa', 260],
  ['Pakora 4', 300],
  ['Egg', 75],
  ['Protein shake', 150],
  ['Fresh juice', 120],
  ['Yogurt 1 cup', 150],
  ['Salad', 50],
  ['Doodh patti/chai', 90],
  ['Green tea', 2],
  ['Zeera water', 5],
  ['Chia water', 70],
  ['Banana', 105],
  ['Apple', 95],
  ['Dates 3', 200],
];

export const DEFAULT_COUNTERS: Array<[string, string, number]> = [
  ['tea', 'Tea cups', 90],
  ['gt', 'Green tea', 2],
  ['cig', 'Cigarettes', 0],
  ['water', 'Water glasses', 0],
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  'Food',
  'Rent',
  'Bills',
  'Transport',
  'Family',
  'Health',
  'Education',
  'Sadaqah',
  'Smoking',
  'Shopping',
  'Other',
];

export const EXERCISE_POSES: Record<PoseKey, { path: string; head: [number, number] }> = {
  squat: { path: 'M32 18L26 36L42 42L38 58M29 26H48', head: [34, 10] },
  push: { path: 'M10 40L46 32M46 32V52M10 40L6 52M30 36V52', head: [54, 28] },
  plank: { path: 'M8 46L46 34M46 34V50H56', head: [53, 28] },
  crunch: { path: 'M10 52H30L42 36L52 52M30 52L18 36', head: [47, 29] },
  press: { path: 'M32 18V40L22 58M32 40L42 58M32 24L20 20V6M32 24L44 20V6', head: [32, 10] },
  row: { path: 'M48 20L28 36L30 58M38 28L38 46', head: [54, 15] },
  lunge: { path: 'M30 16V34L46 40V58M30 34L18 48L6 56', head: [30, 8] },
  run: {
    path: 'M36 16L30 36L42 44L38 58M30 36L20 50L8 50M34 22L48 30M34 22L20 28',
    head: [39, 9],
  },
  leg: { path: 'M8 52H36L40 14', head: [7, 44] },
  climb: { path: 'M50 24L28 36L8 52M28 36L40 46L34 52M50 24V52', head: [55, 17] },
};

export const WORKOUTS: Record<number, { title: string; items: ExerciseDef[] }> = {
  1: {
    title: 'Legs and core',
    items: [
      { n: 'Treadmill warm-up', k: 'run', s: 'Easy pace', m: 10, t: 'Stand tall, swing arms' },
      { n: 'Squats', k: 'squat', s: '3 × 12', m: 12, t: 'Hips back, chest up' },
      { n: 'Lunges', k: 'lunge', s: '3 × 10 each leg', m: 10, t: 'Front knee over ankle' },
      { n: 'Plank', k: 'plank', s: '3 × 30 s', m: 5, t: 'Straight line, tight belly' },
    ],
  },
  2: {
    title: 'Chest and arms',
    items: [
      { n: 'Brisk walk', k: 'run', s: 'Warm-up', m: 10, t: 'Steady breathing' },
      {
        n: 'Push-ups (knees if needed)',
        k: 'push',
        s: '3 × 10',
        m: 10,
        t: 'Lower chest with control',
      },
      { n: 'Shoulder press', k: 'press', s: '3 × 12', m: 12, t: 'Do not arch your back' },
      { n: 'Crunches', k: 'crunch', s: '3 × 15', m: 8, t: 'Lift shoulders, not neck' },
    ],
  },
  3: {
    title: 'Cardio and belly',
    items: [
      { n: 'Incline walk', k: 'run', s: 'Brisk', m: 25, t: 'Hold rails lightly' },
      { n: 'Mountain climbers', k: 'climb', s: '3 × 20', m: 8, t: 'Keep hips low' },
      { n: 'Leg raises', k: 'leg', s: '3 × 12', m: 8, t: 'Lower slowly' },
      { n: 'Plank', k: 'plank', s: '3 × 40 s', m: 5, t: 'Do not hold breath' },
    ],
  },
  4: {
    title: 'Back and core',
    items: [
      { n: 'Cycle or walk', k: 'run', s: 'Warm-up', m: 10, t: 'Easy pace' },
      { n: 'Bent-over row', k: 'row', s: '3 × 12', m: 12, t: 'Flat back, pull to waist' },
      { n: 'Squats', k: 'squat', s: '3 × 12', m: 10, t: 'Heels down' },
      { n: 'Crunches', k: 'crunch', s: '3 × 15', m: 8, t: 'Breathe out going up' },
    ],
  },
  5: {
    title: 'Full body',
    items: [
      {
        n: 'Treadmill intervals',
        k: 'run',
        s: '1 min fast, 2 easy',
        m: 20,
        t: 'Slow down if dizzy',
      },
      { n: 'Push-ups', k: 'push', s: '3 × 10', m: 8, t: 'Body straight' },
      { n: 'Lunges', k: 'lunge', s: '3 × 10 each', m: 10, t: 'Short, safe steps' },
      { n: 'Mountain climbers', k: 'climb', s: '3 × 15', m: 8, t: 'Hands under shoulders' },
    ],
  },
};

export const MOTIVATIONS = [
  {
    text: 'Seek help through patience and prayer.',
    ref: 'Quran 2:153',
    ar: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ',
  },
  {
    text: 'Allah does not change a people until they change themselves.',
    ref: 'Quran 13:11',
    ar: 'إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنفُسِهِمْ',
  },
  {
    text: 'With hardship comes ease.',
    ref: 'Quran 94:6',
    ar: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
  },
  {
    text: 'The deeds Allah loves most are the regular ones, even if small.',
    ref: 'Sahih al-Bukhari',
    ar: 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
  },
  {
    text: 'Take account of yourself before you are taken to account.',
    ref: 'Umar ibn al-Khattab (RA)',
    ar: 'حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا',
  },
];

export const TASBIH_PRESETS = [
  { label: 'SubhanAllah', ar: 'سُبْحَانَ اللَّهِ', target: 33 },
  { label: 'Alhamdulillah', ar: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { label: 'Allahu Akbar', ar: 'اللَّهُ أَكْبَرُ', target: 34 },
  { label: 'Astaghfirullah', ar: 'أَسْتَغْفِرُ اللَّهَ', target: 100 },
  { label: 'Durood Sharif', ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', target: 100 },
];

export const pad2 = (n: number) => String(Math.floor(Math.max(0, n))).padStart(2, '0');

export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function formatTimeFromHours(h: number): string {
  if (!Number.isFinite(h)) return '--:--';
  const normalized = ((h % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60) % 1440;
  return `${pad2(Math.floor(totalMinutes / 60))}:${pad2(totalMinutes % 60)}`;
}

export function createDefaultConfig(startDate = toIsoDate(new Date())): NizamConfig {
  return {
    city: 'Islamabad',
    lat: 33.6844,
    lon: 73.0479,
    calcMethod: 'karachi',
    asrHanafi: true,
    jam: '06:20',
    w: '',
    h: '',
    age: '',
    sex: 'm',
    goal: '',
    start: startDate,
    subs: 'Programming, Calculus, English, Islamic Studies',
    L: {},
    hide: [],
    tasbihTarget: 33,
    tasbihPhrase: 'SubhanAllah',
  };
}

export function getDefaultList(cfg: NizamConfig, key: string): string[][] {
  const [hStr, mStr] = (cfg.jam || '06:20').split(':');
  const jamHours = (Number(hStr) || 6) + (Number(mStr) || 20) / 60;

  if (key === 'today') {
    return [
      ['wake', formatTimeFromHours(jamHours - 50 / 60), 'Wake and wudu'],
      ['quran', formatTimeFromHours(jamHours - 40 / 60), 'Quran, 30 minutes'],
      ['fajr', cfg.jam || '06:20', 'Fajr jamaat'],
      ['drink', '06:45', 'Zeera or chia water, empty stomach'],
      ['walk', '07:00', 'Slow walk, 1 km'],
      ['bf', '07:30', 'Breakfast: 2 eggs, protein juice'],
      ['lunch', '13:30', 'Lunch: salad and yogurt'],
    ];
  }
  if (key === 'extra') {
    return [
      ['am', 'Morning adhkar'],
      ['pm', 'Evening adhkar'],
      ['ist', 'Istighfar 100×'],
      ['dur', 'Durood 100×'],
      ['mulk', 'Surah Al-Mulk before sleep'],
      ['sad', 'Sadaqah'],
      ['par', 'Call or serve parents'],
      ['sleep', 'In bed soon after Isha'],
    ];
  }
  if (key === 'foods') {
    return DEFAULT_FOODS.map(([name, kcal]) => [name, String(kcal)]);
  }
  if (key === 'cnt') {
    return DEFAULT_COUNTERS.map(([id, label]) => [id, label]);
  }
  if (key === 'cats') {
    return DEFAULT_EXPENSE_CATEGORIES.map((c) => [c, c]);
  }
  if (key === 'subs') {
    return (cfg.subs || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => [s, s]);
  }
  if (key.startsWith('w_')) {
    const dayIdx = Number(key.slice(2));
    const workout = WORKOUTS[dayIdx];
    return workout
      ? workout.items.map((e, i) => [`ex${i}`, e.n, e.s, String(e.m), e.k, e.t])
      : [];
  }
  return [];
}

export function getList(cfg: NizamConfig, key: string): string[][] {
  return cfg.L?.[key] ?? getDefaultList(cfg, key);
}
