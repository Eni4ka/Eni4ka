import { isSimilar } from './temperament';
import type { Outcome, Review, Traits } from './types';

export interface RatingStats {
  count: number;
  helped: number;
  partly: number;
  notHelped: number;
  /** Share of "helped" among all reviews, 0..1. Null when there are no reviews. */
  helpedRate: number | null;
  /** Share of "helped" + "partly", 0..1. */
  anyEffectRate: number | null;
  avgStars: number | null;
}

export function computeStats(reviews: Review[]): RatingStats {
  const count = reviews.length;
  const by = (o: Outcome) => reviews.filter((r) => r.outcome === o).length;
  const helped = by('helped');
  const partly = by('partly');
  const notHelped = by('not_helped');
  const avgStars = count ? Math.round((reviews.reduce((s, r) => s + r.stars, 0) / count) * 10) / 10 : null;
  return {
    count,
    helped,
    partly,
    notHelped,
    helpedRate: count ? helped / count : null,
    anyEffectRate: count ? (helped + partly) / count : null,
    avgStars,
  };
}

export interface PlaybookRatings {
  all: RatingStats;
  /** Ratings from parents of children with a similar temperament and age (±2 years). */
  similar: RatingStats | null;
}

export function ratingsFor(
  playbookId: string,
  reviews: Review[],
  child?: { traits: Traits | null; age: number } | null,
): PlaybookRatings {
  const own = reviews.filter((r) => r.playbookId === playbookId);
  const all = computeStats(own);
  if (!child?.traits) return { all, similar: null };
  const similarReviews = own.filter(
    (r) => Math.abs(r.childAge - child.age) <= 2 && isSimilar(r.traitsSnapshot, child.traits),
  );
  return { all, similar: computeStats(similarReviews) };
}

export function formatPercent(rate: number | null): string {
  return rate == null ? '—' : `${Math.round(rate * 100)}%`;
}

export const OUTCOME_LABELS: Record<Outcome, string> = {
  helped: 'Помогло',
  partly: 'Частично',
  not_helped: 'Не помогло',
};
