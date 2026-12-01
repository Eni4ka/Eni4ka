/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PLAYBOOKS, SITUATIONS } from '../content';
import { computeStats, ratingsFor } from './ratings';
import { reasonForChild, recommend, temperamentRelevance, tipsForChild } from './recommend';
import { QUIZ, TRAIT_KEYS, isSimilar, portrait, portraitDescription, scoreQuiz } from './temperament';
import { trialDay, trialStatus } from './trials';
import type { Review, Traits } from './types';

const flat = (v: number): Traits =>
  Object.fromEntries(TRAIT_KEYS.map((k) => [k, v])) as Traits;

function review(partial: Partial<Review>): Review {
  return {
    id: Math.random().toString(36),
    playbookId: 'tantrums-calm-container',
    childAge: 4,
    traitsSnapshot: flat(3),
    outcome: 'helped',
    stars: 5,
    triedDays: 14,
    createdAt: '2026-12-01T00:00:00Z',
    ...partial,
  };
}

describe('temperament quiz', () => {
  it('has exactly two questions per trait', () => {
    for (const key of TRAIT_KEYS) {
      assert.equal(QUIZ.filter((q) => q.trait === key).length, 2, key);
    }
  });

  it('scores reversed questions inversely', () => {
    const answers = Object.fromEntries(QUIZ.map((q) => [q.id, q.reversed ? 1 : 5]));
    assert.deepEqual(scoreQuiz(answers), flat(5));
    const opposite = Object.fromEntries(QUIZ.map((q) => [q.id, q.reversed ? 5 : 1]));
    assert.deepEqual(scoreQuiz(opposite), flat(1));
  });

  it('treats unanswered questions as neutral', () => {
    assert.deepEqual(scoreQuiz({}), flat(3));
  });
});

describe('portrait', () => {
  it('names the two most pronounced traits', () => {
    const traits = { ...flat(3), activity: 5, persistence: 4.5 };
    assert.equal(portrait(traits), 'энергичный и настойчивый');
  });

  it('uses feminine forms for girls', () => {
    const traits = { ...flat(3), adaptability: 1, sensitivity: 5 };
    assert.equal(portrait(traits, 'girl'), 'осторожная и чувствительная');
  });

  it('falls back to a balanced description', () => {
    assert.equal(portrait(flat(3)), 'уравновешенный');
    assert.equal(portrait(flat(3), 'girl'), 'уравновешенная');
  });
});

describe('similarity', () => {
  it('needs at least 4 of 6 traits within one point', () => {
    const a = flat(3);
    assert.equal(isSimilar(a, { ...a, activity: 5, intensity: 5 }), true);
    assert.equal(isSimilar(a, { ...a, activity: 5, intensity: 5, persistence: 5 }), false);
    assert.equal(isSimilar(a, null), false);
  });
});

describe('ratings', () => {
  it('returns empty stats when there are no reviews', () => {
    const stats = computeStats([]);
    assert.equal(stats.count, 0);
    assert.equal(stats.helpedRate, null);
    assert.equal(stats.avgStars, null);
  });

  it('computes shares and average stars', () => {
    const stats = computeStats([
      review({ outcome: 'helped', stars: 5 }),
      review({ outcome: 'partly', stars: 4 }),
      review({ outcome: 'not_helped', stars: 2 }),
      review({ outcome: 'helped', stars: 4 }),
    ]);
    assert.equal(stats.count, 4);
    assert.equal(stats.helpedRate, 0.5);
    assert.equal(stats.anyEffectRate, 0.75);
    assert.equal(stats.avgStars, 3.8);
  });

  it('filters similar children by temperament and age', () => {
    const child = { traits: flat(3), age: 5 };
    const reviews = [
      review({ childAge: 5 }),
      review({ childAge: 9 }), // too old
      review({ childAge: 4, traitsSnapshot: flat(5) }), // different temperament
      review({ playbookId: 'other' }),
    ];
    const r = ratingsFor('tantrums-calm-container', reviews, child);
    assert.equal(r.all.count, 3);
    assert.equal(r.similar?.count, 1);
  });
});

describe('recommendations', () => {
  it('only recommends age-appropriate playbooks', () => {
    for (const p of recommend(PLAYBOOKS, 2, null, 50)) {
      assert.ok(p.ageMin <= 2 && p.ageMax >= 2, p.id);
    }
    assert.ok(!recommend(PLAYBOOKS, 2, null, 50).some((p) => p.id === 'homework-plan-then-work'));
  });

  it('ranks playbooks with tips for pronounced traits first', () => {
    const traits = { ...flat(3), adaptability: 1 };
    const top = recommend(PLAYBOOKS, 5, traits, 50);
    const scores = top.map((p) => temperamentRelevance(p, traits));
    assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  });

  it('returns only tips that match the child', () => {
    const p = PLAYBOOKS.find((x) => x.id === 'tantrums-calm-container')!;
    assert.deepEqual(tipsForChild(p, flat(3)), []);
    const tips = tipsForChild(p, { ...flat(3), intensity: 5 });
    assert.equal(tips.length, 1);
    assert.equal(tips[0].trait, 'intensity');
  });
});

describe('content integrity', () => {
  it('every playbook is complete and points to a real situation', () => {
    const ids = new Set<string>();
    for (const p of PLAYBOOKS) {
      assert.ok(!ids.has(p.id), `duplicate id ${p.id}`);
      ids.add(p.id);
      assert.ok(SITUATIONS.some((s) => s.id === p.situationId), `${p.id}: unknown situation`);
      assert.ok(p.ageMin <= p.ageMax, `${p.id}: age range`);
      assert.ok(p.steps.length >= 3, `${p.id}: steps`);
      assert.ok(p.examples.length >= 1, `${p.id}: examples`);
      assert.ok(p.expectedResult.signs.length >= 2, `${p.id}: signs`);
      assert.ok(p.why.approaches.length >= 1, `${p.id}: approaches`);
      assert.ok(p.avoid.length >= 2, `${p.id}: avoid`);
      assert.ok(Object.keys(p.temperamentTips).length >= 3, `${p.id}: temperament tips`);
      assert.ok(p.trialDays >= 7, `${p.id}: trial days`);
      assert.ok(p.whenToSeekHelp.length > 20, `${p.id}: when to seek help`);
    }
  });

  it('every situation has at least one playbook', () => {
    for (const s of SITUATIONS) {
      assert.ok(PLAYBOOKS.some((p) => p.situationId === s.id), s.id);
    }
  });
});

describe('trials', () => {
  const start = new Date(2026, 11, 1, 10, 0).toISOString();
  const trial = (checkins: { date: string; mood: 'good' | 'ok' | 'bad' }[] = []) => ({
    id: 't',
    playbookId: 'p',
    childId: 'c',
    startedAt: start,
    checkins,
  });

  it('counts days from the start date', () => {
    assert.equal(trialDay(trial(), new Date(2026, 11, 1, 23, 0)), 1);
    assert.equal(trialDay(trial(), new Date(2026, 11, 4, 8, 0)), 4);
  });

  it('builds a day strip and spots missed days', () => {
    const st = trialStatus(
      trial([
        { date: '2026-12-01', mood: 'bad' },
        { date: '2026-12-03', mood: 'good' },
      ]),
      14,
      new Date(2026, 11, 4, 12, 0),
    );
    assert.deepEqual(st.cells.slice(0, 5), ['bad', 'missed', 'good', 'today', 'future']);
    assert.equal(st.day, 4);
    assert.equal(st.checkedToday, false);
    assert.equal(st.canFillYesterday, false);
    assert.equal(st.due, false);
    assert.deepEqual(st.counts, { good: 1, ok: 0, bad: 1 });
  });

  it('becomes due after the last day', () => {
    const st = trialStatus(trial(), 7, new Date(2026, 11, 9, 12, 0));
    assert.equal(st.due, true);
    assert.equal(st.day, 7);
  });

  it('allows filling in a missed yesterday', () => {
    const st = trialStatus(trial([{ date: '2026-12-01', mood: 'ok' }]), 14, new Date(2026, 11, 3, 9, 0));
    assert.equal(st.canFillYesterday, true);
  });
});

describe('portrait texts', () => {
  it('describes pronounced traits and what helps', () => {
    const text = portraitDescription(
      { activity: 5, intensity: 4.5, adaptability: 3, sensitivity: 3, persistence: 5, distractibility: 3 },
      'Миша',
    );
    assert.match(text, /^Миша /);
    assert.match(text, /Легче, когда/);
  });

  it('explains why a playbook fits', () => {
    const p = PLAYBOOKS.find((x) => x.id === 'tantrums-calm-container')!;
    assert.match(reasonForChild(p, null), /по возрасту/);
    const reason = reasonForChild(p, { activity: 3, intensity: 5, adaptability: 3, sensitivity: 3, persistence: 5, distractibility: 3 });
    assert.match(reason, /бурные эмоции/);
  });
});
