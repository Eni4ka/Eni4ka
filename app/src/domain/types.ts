export type TraitKey =
  | 'activity'
  | 'intensity'
  | 'adaptability'
  | 'sensitivity'
  | 'persistence'
  | 'distractibility';

/** Each trait is scored 1 (low) to 5 (high). */
export type Traits = Record<TraitKey, number>;

export type Gender = 'boy' | 'girl';

export interface Child {
  id: string;
  name: string;
  /** Optional: only used for grammar (спокойный / спокойная). */
  gender: Gender | null;
  birthYear: number;
  /** Null until the temperament quiz is completed. */
  traits: Traits | null;
  createdAt: string;
}

export interface Situation {
  id: string;
  title: string;
  emoji: string;
  description: string;
}

export interface PlaybookStep {
  title: string;
  details: string;
  /** Ready-to-use phrases for the parent. */
  phrases?: string[];
}

export interface DialogueLine {
  who: 'parent' | 'child';
  text: string;
}

export interface PlaybookExample {
  context: string;
  dialogue: DialogueLine[];
  outcome: string;
}

export interface TraitTip {
  /** Advice when the child scores high (4–5) on the trait. */
  high?: string;
  /** Advice when the child scores low (1–2) on the trait. */
  low?: string;
}

export interface Playbook {
  id: string;
  situationId: string;
  title: string;
  ageMin: number;
  ageMax: number;
  summary: string;
  goal: string;
  expectedResult: {
    summary: string;
    timeframe: string;
    signs: string[];
  };
  steps: PlaybookStep[];
  examples: PlaybookExample[];
  why: {
    explanation: string;
    approaches: string[];
  };
  avoid: string[];
  temperamentTips: Partial<Record<TraitKey, TraitTip>>;
  /** Recommended length of the trial before judging whether it helped. */
  trialDays: number;
  whenToSeekHelp: string;
}

export type Outcome = 'helped' | 'partly' | 'not_helped';

export interface Checkin {
  /** ISO date (yyyy-mm-dd) of the check-in. */
  date: string;
  mood: 'good' | 'ok' | 'bad';
  note?: string;
}

export interface Trial {
  id: string;
  playbookId: string;
  childId: string;
  startedAt: string;
  checkins: Checkin[];
  finishedAt?: string;
  reviewId?: string;
}

export interface Review {
  id: string;
  playbookId: string;
  childAge: number;
  traitsSnapshot: Traits | null;
  outcome: Outcome;
  stars: number;
  text?: string;
  triedDays: number;
  createdAt: string;
  /** True for reviews written on this device. */
  isMine?: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

export interface Settings {
  reminder: ReminderSettings;
}
