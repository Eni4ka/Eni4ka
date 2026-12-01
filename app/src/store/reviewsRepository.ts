import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Review } from '../domain/types';

/**
 * Where reviews live. Stage 1 keeps them on the device; stage 2 swaps in a
 * backend implementation (shared reviews from all parents, with moderation).
 *
 * Reviews must only ever come from real parents — never seed fake ones.
 */
export interface ReviewsRepository {
  list(): Promise<Review[]>;
  add(review: Review): Promise<Review>;
}

const KEY = 'kluchik/reviews/v1';

export const localReviewsRepository: ReviewsRepository = {
  async list() {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Review[]) : [];
  },
  async add(review) {
    const existing = await this.list();
    await AsyncStorage.setItem(KEY, JSON.stringify([review, ...existing]));
    return review;
  },
};
