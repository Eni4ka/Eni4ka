import { TRAIT_KEYS, traitLevel } from './temperament';
import type { Playbook, Traits } from './types';

export function fitsAge(playbook: Playbook, age: number): boolean {
  return age >= playbook.ageMin && age <= playbook.ageMax;
}

/**
 * How relevant a playbook is to a child's temperament: +1 for every pronounced trait
 * (high or low) the playbook has a specific tip for.
 */
export function temperamentRelevance(playbook: Playbook, traits: Traits | null): number {
  if (!traits) return 0;
  let score = 0;
  for (const key of TRAIT_KEYS) {
    const tip = playbook.temperamentTips[key];
    if (!tip) continue;
    const level = traitLevel(traits[key]);
    if ((level === 'high' && tip.high) || (level === 'low' && tip.low)) score += 1;
  }
  return score;
}

export function recommend(playbooks: Playbook[], age: number, traits: Traits | null, limit = 5): Playbook[] {
  return playbooks
    .filter((p) => fitsAge(p, age))
    .map((p) => ({ p, score: temperamentRelevance(p, traits) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

/** Tips that apply to this child, in trait order. */
export function tipsForChild(playbook: Playbook, traits: Traits | null): { trait: (typeof TRAIT_KEYS)[number]; text: string }[] {
  if (!traits) return [];
  const result: { trait: (typeof TRAIT_KEYS)[number]; text: string }[] = [];
  for (const key of TRAIT_KEYS) {
    const tip = playbook.temperamentTips[key];
    if (!tip) continue;
    const level = traitLevel(traits[key]);
    const text = level === 'high' ? tip.high : level === 'low' ? tip.low : undefined;
    if (text) result.push({ trait: key, text });
  }
  return result;
}

/** Short phrases for why a playbook fits a pronounced trait. */
export const TRAIT_REASON: Record<(typeof TRAIT_KEYS)[number], { high: string; low: string }> = {
  activity: { high: 'много двигается', low: 'любит спокойный темп' },
  intensity: { high: 'бурные эмоции', low: 'тихо выражает недовольство' },
  adaptability: { high: 'легко переключается', low: 'долго привыкает к новому' },
  sensitivity: { high: 'остро реагирует', low: 'не замечает мелочей' },
  persistence: { high: 'упорство', low: 'легко сдаётся' },
  distractibility: { high: 'легко отвлекается', low: 'глубоко увлекается' },
};

/** «Учитывает: бурные эмоции, упорство» — or a plain age fit when there is no temperament match. */
export function reasonForChild(playbook: Playbook, traits: Traits | null): string {
  const tips = tipsForChild(playbook, traits);
  if (!traits) return 'Подходит по возрасту';
  if (tips.length === 0) return 'Подходит по возрасту';
  const words = tips.slice(0, 2).map((t) => TRAIT_REASON[t.trait][traitLevel(traits[t.trait]) === 'high' ? 'high' : 'low']);
  return `Учитывает: ${words.join(', ')}`;
}
