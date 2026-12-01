import type { Gender, TraitKey, Traits } from './types';

export const TRAIT_KEYS: TraitKey[] = [
  'activity',
  'intensity',
  'adaptability',
  'sensitivity',
  'persistence',
  'distractibility',
];

export interface TraitMeta {
  title: string;
  low: string;
  high: string;
}

export const TRAITS: Record<TraitKey, TraitMeta> = {
  activity: {
    title: 'Активность',
    low: 'спокойный, усидчивый',
    high: 'постоянно в движении',
  },
  intensity: {
    title: 'Сила реакций',
    low: 'реагирует мягко',
    high: 'бурные эмоции',
  },
  adaptability: {
    title: 'Привыкание к новому',
    low: 'долго привыкает, осторожен',
    high: 'легко переключается',
  },
  sensitivity: {
    title: 'Чувствительность',
    low: 'не замечает шума и неудобств',
    high: 'остро реагирует на звуки, ткани, тон',
  },
  persistence: {
    title: 'Настойчивость',
    low: 'легко отступает',
    high: 'упорный, «не сдвинешь»',
  },
  distractibility: {
    title: 'Отвлекаемость',
    low: 'сосредоточенный',
    high: 'легко отвлекается',
  },
};

export interface QuizQuestion {
  id: string;
  trait: TraitKey;
  text: string;
  /** If true, agreement means a LOWER trait score. */
  reversed?: boolean;
}

/** Two statements per trait; answers are 1 (совсем не про него) … 5 (точно про него). */
export const QUIZ: QuizQuestion[] = [
  { id: 'a1', trait: 'activity', text: 'Ребёнку трудно долго сидеть на месте — за столом, в машине, в очереди.' },
  { id: 'a2', trait: 'activity', text: 'Ребёнок предпочитает спокойные занятия: рисовать, собирать, рассматривать книги.', reversed: true },
  { id: 'i1', trait: 'intensity', text: 'Когда ребёнок расстроен или рад, это слышно на всю квартиру.' },
  { id: 'i2', trait: 'intensity', text: 'Даже недовольство ребёнок выражает спокойно.', reversed: true },
  { id: 'd1', trait: 'adaptability', text: 'Ребёнок быстро привыкает к новым людям, местам и изменениям в планах.' },
  { id: 'd2', trait: 'adaptability', text: 'Неожиданная смена планов надолго выбивает ребёнка из колеи.', reversed: true },
  { id: 's1', trait: 'sensitivity', text: 'Ребёнка раздражают бирки на одежде, громкие звуки, яркий свет или «не та» еда.' },
  { id: 's2', trait: 'sensitivity', text: 'Ребёнок остро реагирует на тон голоса — строгое замечание может довести до слёз.' },
  { id: 'p1', trait: 'persistence', text: 'Если ребёнок чего-то захотел, он будет добиваться этого очень долго.' },
  { id: 'p2', trait: 'persistence', text: 'Если что-то не получается, ребёнок быстро бросает и переключается.', reversed: true },
  { id: 'x1', trait: 'distractibility', text: 'По пути к выполнению просьбы ребёнок легко отвлекается на что-то другое.' },
  { id: 'x2', trait: 'distractibility', text: 'Когда ребёнок чем-то увлечён, его трудно отвлечь даже вопросом.', reversed: true },
];

export const ANSWER_LABELS = [
  'Совсем не так',
  'Скорее нет',
  'Иногда',
  'Скорее да',
  'Точно так',
];

/** answers: question id → 1..5. Missing answers count as neutral (3). */
export function scoreQuiz(answers: Record<string, number>): Traits {
  const sums = {} as Record<TraitKey, number[]>;
  for (const key of TRAIT_KEYS) sums[key] = [];
  for (const q of QUIZ) {
    const raw = answers[q.id] ?? 3;
    sums[q.trait].push(q.reversed ? 6 - raw : raw);
  }
  const traits = {} as Traits;
  for (const key of TRAIT_KEYS) {
    const values = sums[key];
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    traits[key] = Math.round(avg * 10) / 10;
  }
  return traits;
}

export type TraitLevel = 'low' | 'mid' | 'high';

export function traitLevel(value: number): TraitLevel {
  if (value >= 3.75) return 'high';
  if (value <= 2.25) return 'low';
  return 'mid';
}

const PORTRAIT_WORDS: Record<TraitKey, { high: string; low: string }> = {
  activity: { high: 'энергичный', low: 'спокойный' },
  intensity: { high: 'эмоциональный', low: 'сдержанный' },
  adaptability: { high: 'гибкий', low: 'осторожный' },
  sensitivity: { high: 'чувствительный', low: 'невозмутимый' },
  persistence: { high: 'настойчивый', low: 'уступчивый' },
  distractibility: { high: 'любознательный', low: 'сосредоточенный' },
};

/** Masculine adjective (…ый/…ий/…ой) → feminine (…ая/…яя). */
function feminine(word: string): string {
  if (word.endsWith('кий') || word.endsWith('гий') || word.endsWith('хий')) return word.slice(0, -2) + 'ая';
  if (word.endsWith('ий')) return word.slice(0, -2) + 'яя';
  if (word.endsWith('ый') || word.endsWith('ой')) return word.slice(0, -2) + 'ая';
  return word;
}

/** Short human portrait from the two most pronounced traits, e.g. «энергичный и настойчивый». */
export function portrait(traits: Traits, gender: Gender = 'boy'): string {
  const ranked = TRAIT_KEYS.map((key) => ({ key, strength: Math.abs(traits[key] - 3), value: traits[key] }))
    .filter((t) => t.strength >= 0.75)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 2);
  const words = ranked.length
    ? ranked.map((t) => PORTRAIT_WORDS[t.key][t.value > 3 ? 'high' : 'low'])
    : ['уравновешенный'];
  return words.map((w) => (gender === 'girl' ? feminine(w) : w)).join(' и ');
}

/**
 * Two children are "similar" when at least 4 of 6 traits differ by ≤ 1 point.
 * Used to show ratings from parents of children with a similar temperament.
 */
export function isSimilar(a: Traits | null, b: Traits | null): boolean {
  if (!a || !b) return false;
  const close = TRAIT_KEYS.filter((key) => Math.abs(a[key] - b[key]) <= 1).length;
  return close >= 4;
}

export function ageFromBirthYear(birthYear: number, now: Date = new Date()): number {
  return Math.max(0, now.getFullYear() - birthYear);
}
