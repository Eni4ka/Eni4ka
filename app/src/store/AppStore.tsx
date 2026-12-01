import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { Checkin, Child, Gender, Outcome, Review, Traits, Trial } from '../domain/types';
import { localReviewsRepository, type ReviewsRepository } from './reviewsRepository';

const STORAGE_KEY = 'kluchik/state/v1';

interface PersistedState {
  children: Child[];
  activeChildId: string | null;
  trials: Trial[];
}

const EMPTY: PersistedState = { children: [], activeChildId: null, trials: [] };

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 1-based day number of a trial (day 1 = the day it started). */
export function trialDay(trial: Trial, now: Date = new Date()): number {
  const start = new Date(trial.startedAt);
  start.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.floor((today.getTime() - start.getTime()) / 86_400_000) + 1;
}

interface AppStore {
  hydrated: boolean;
  children: Child[];
  activeChild: Child | null;
  trials: Trial[];
  reviews: Review[];
  addChild(input: { name: string; gender: Gender; birthYear: number }): Child;
  setChildTraits(childId: string, traits: Traits): void;
  setActiveChild(childId: string): void;
  removeChild(childId: string): void;
  startTrial(playbookId: string, childId: string): Trial;
  checkin(trialId: string, mood: Checkin['mood'], note?: string): void;
  abandonTrial(trialId: string): void;
  submitReview(input: {
    trialId?: string;
    playbookId: string;
    childAge: number;
    traits: Traits | null;
    outcome: Outcome;
    stars: number;
    text?: string;
    triedDays: number;
  }): Promise<Review>;
}

const Ctx = createContext<AppStore | null>(null);

export function AppStoreProvider({
  children: node,
  reviewsRepository = localReviewsRepository,
}: {
  children: ReactNode;
  reviewsRepository?: ReviewsRepository;
}) {
  const [state, setState] = useState<PersistedState>(EMPTY);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const skipFirstSave = useRef(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && !cancelled) setState({ ...EMPTY, ...(JSON.parse(raw) as PersistedState) });
      } catch {
        // Corrupt or unavailable storage: start fresh rather than crash.
      }
      try {
        const loaded = await reviewsRepository.list();
        if (!cancelled) setReviews(loaded);
      } catch {
        // Reviews are optional for the app to work.
      }
      if (!cancelled) setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [reviewsRepository]);

  useEffect(() => {
    if (!hydrated) return;
    if (skipFirstSave.current) {
      skipFirstSave.current = false;
      return;
    }
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [state, hydrated]);

  const addChild = useCallback<AppStore['addChild']>((input) => {
    const child: Child = { id: newId(), ...input, traits: null, createdAt: new Date().toISOString() };
    setState((s) => ({ ...s, children: [...s.children, child], activeChildId: child.id }));
    return child;
  }, []);

  const setChildTraits = useCallback<AppStore['setChildTraits']>((childId, traits) => {
    setState((s) => ({ ...s, children: s.children.map((c) => (c.id === childId ? { ...c, traits } : c)) }));
  }, []);

  const setActiveChild = useCallback<AppStore['setActiveChild']>((childId) => {
    setState((s) => ({ ...s, activeChildId: childId }));
  }, []);

  const removeChild = useCallback<AppStore['removeChild']>((childId) => {
    setState((s) => {
      const remaining = s.children.filter((c) => c.id !== childId);
      return {
        children: remaining,
        activeChildId: s.activeChildId === childId ? (remaining[0]?.id ?? null) : s.activeChildId,
        trials: s.trials.filter((t) => t.childId !== childId),
      };
    });
  }, []);

  const startTrial = useCallback<AppStore['startTrial']>((playbookId, childId) => {
    const trial: Trial = { id: newId(), playbookId, childId, startedAt: new Date().toISOString(), checkins: [] };
    setState((s) => ({ ...s, trials: [trial, ...s.trials] }));
    return trial;
  }, []);

  const checkin = useCallback<AppStore['checkin']>((trialId, mood, note) => {
    const date = todayISO();
    setState((s) => ({
      ...s,
      trials: s.trials.map((t) =>
        t.id === trialId
          ? { ...t, checkins: [...t.checkins.filter((c) => c.date !== date), { date, mood, note }] }
          : t,
      ),
    }));
  }, []);

  const abandonTrial = useCallback<AppStore['abandonTrial']>((trialId) => {
    setState((s) => ({ ...s, trials: s.trials.filter((t) => t.id !== trialId) }));
  }, []);

  const submitReview = useCallback<AppStore['submitReview']>(
    async ({ trialId, playbookId, childAge, traits, outcome, stars, text, triedDays }) => {
      const review: Review = {
        id: newId(),
        playbookId,
        childAge,
        traitsSnapshot: traits,
        outcome,
        stars,
        text: text?.trim() || undefined,
        triedDays,
        createdAt: new Date().toISOString(),
        isMine: true,
      };
      const saved = await reviewsRepository.add(review);
      setReviews((r) => [saved, ...r]);
      if (trialId) {
        setState((s) => ({
          ...s,
          trials: s.trials.map((t) =>
            t.id === trialId ? { ...t, finishedAt: new Date().toISOString(), reviewId: saved.id } : t,
          ),
        }));
      }
      return saved;
    },
    [reviewsRepository],
  );

  const value = useMemo<AppStore>(() => {
    const activeChild =
      state.children.find((c) => c.id === state.activeChildId) ?? state.children[0] ?? null;
    return {
      hydrated,
      children: state.children,
      activeChild,
      trials: state.trials,
      reviews,
      addChild,
      setChildTraits,
      setActiveChild,
      removeChild,
      startTrial,
      checkin,
      abandonTrial,
      submitReview,
    };
  }, [state, reviews, hydrated, addChild, setChildTraits, setActiveChild, removeChild, startTrial, checkin, abandonTrial, submitReview]);

  return <Ctx.Provider value={value}>{node}</Ctx.Provider>;
}

export function useAppStore(): AppStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return ctx;
}
