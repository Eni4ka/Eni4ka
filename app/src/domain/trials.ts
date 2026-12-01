import type { Checkin, Trial } from './types';

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
}

export function yesterdayISO(now: Date = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return toISODate(d);
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** 1-based day number of a trial (day 1 = the day it started). */
export function trialDay(trial: Pick<Trial, 'startedAt'>, now: Date = new Date()): number {
  const start = startOfDay(new Date(trial.startedAt));
  return Math.floor((startOfDay(now).getTime() - start.getTime()) / 86_400_000) + 1;
}

/** ISO date of the given 1-based trial day. */
export function dateOfTrialDay(trial: Pick<Trial, 'startedAt'>, day: number): string {
  const d = startOfDay(new Date(trial.startedAt));
  d.setDate(d.getDate() + day - 1);
  return toISODate(d);
}

export type DayCell = Checkin['mood'] | 'today' | 'missed' | 'future';

export interface TrialStatus {
  /** Current day, capped at the trial length. */
  day: number;
  total: number;
  /** All days have passed (or every day is checked) and no review yet: time to ask «помогло?». */
  due: boolean;
  finished: boolean;
  checkedToday: boolean;
  /** Yesterday is inside the trial and has no check-in. */
  canFillYesterday: boolean;
  cells: DayCell[];
  counts: Record<Checkin['mood'], number>;
}

export function trialStatus(trial: Trial, total: number, now: Date = new Date()): TrialStatus {
  const rawDay = trialDay(trial, now);
  const day = Math.min(Math.max(rawDay, 1), total);
  const byDate = new Map(trial.checkins.map((c) => [c.date, c.mood]));
  const today = todayISO(now);
  const cells: DayCell[] = [];
  for (let i = 1; i <= total; i++) {
    const date = dateOfTrialDay(trial, i);
    const mood = byDate.get(date);
    if (mood) cells.push(mood);
    else if (date === today) cells.push('today');
    else if (i < rawDay) cells.push('missed');
    else cells.push('future');
  }
  const counts = { good: 0, ok: 0, bad: 0 };
  for (const c of trial.checkins) counts[c.mood] += 1;
  const finished = Boolean(trial.finishedAt);
  const lastDayChecked = byDate.has(dateOfTrialDay(trial, total));
  const due = !finished && (rawDay > total || lastDayChecked);
  return {
    day,
    total,
    due,
    finished,
    checkedToday: byDate.has(today),
    canFillYesterday: rawDay >= 2 && rawDay <= total + 1 && !byDate.has(yesterdayISO(now)),
    cells,
    counts,
  };
}

/** Returns the ISO date the trial is scheduled to end (last day). */
export function trialEndDate(startedAt: string, total: number): string {
  return dateOfTrialDay({ startedAt }, total);
}

/** Bad days in the first three days are expected: show reassurance instead of alarm. */
export function isEarlyDip(trial: Trial, now: Date = new Date()): boolean {
  return trialDay(trial, now) <= 3;
}
