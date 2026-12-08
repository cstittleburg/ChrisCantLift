import { describe, test, expect } from 'vitest';
import {
  applyEasyWeek, sessionProgress, finishKind, roundsCompleted,
  easyWeekActive, easyWeekEndDate, weeksSinceEasyWeek,
} from '../src/utils/sessionPlan.js';
import { WORKOUT_PROGRAM } from '../src/data/workoutProgram.js';

const LA = WORKOUT_PROGRAM.LOWER_A;
const LB = WORKOUT_PROGRAM.LOWER_B;
const logged = (ex, n = ex.sets) => Array.from({ length: n }, () => ({ weight: 10, reps: 8, rir: 2 }));
const allSets = (w) => Object.fromEntries(w.supersets.flatMap(ss => ss.exercises).filter(e => !e.optional).map(e => [e.id, logged(e)]));

describe('applyEasyWeek: 1–2 sets per exercise', () => {
  test('Pair A drops from 3 to 2 sets, Pairs B–D from 2 to 1', () => {
    const easy = applyEasyWeek(LA);
    expect(easy.supersets.map(ss => ss.exercises.map(e => e.sets))).toEqual([[2, 2], [1, 1], [1, 1], [1, 1]]);
  });
  test('circuits drop to one round', () => {
    expect(applyEasyWeek(WORKOUT_PROGRAM.SHORT_1).circuits[0].rounds).toBe(1);
  });
  test('does not change the program itself', () => {
    applyEasyWeek(LA);
    expect(LA.supersets[0].exercises[0].sets).toBe(3);
  });
});

describe('sessionProgress', () => {
  test('counts prescribed sets, leaving out optional exercises', () => {
    // Lower B has 18 sets (3+3, then 2 each for six exercises); 2 are the optional banded leg extension
    expect(sessionProgress(LB, { sets: {} })).toEqual({ done: 0, total: 16, unit: 'sets' });
  });
  test('extra sets past the prescription do not count twice', () => {
    const rdl = LA.supersets[0].exercises[0];
    expect(sessionProgress(LA, { sets: { [rdl.id]: logged(rdl, 5) } }).done).toBe(3);
  });
  test('circuit days count rounds', () => {
    expect(sessionProgress(WORKOUT_PROGRAM.SHORT_1, { sets: {}, circuitRounds: { 'circuit-wed': 1 } }))
      .toEqual({ done: 1, total: 2, unit: 'rounds' });
  });
});

describe('finishKind: what a finished session counts as', () => {
  test('everything done: full', () => {
    expect(finishKind(LA, { sets: allSets(LA) })).toBe('full');
  });
  test('Pair A done and nothing else: minimum, which counts as done', () => {
    const a = LA.supersets[0].exercises;
    expect(finishKind(LA, { sets: { [a[0].id]: logged(a[0]), [a[1].id]: logged(a[1]) } })).toBe('minimum');
  });
  test('less than Pair A: partial', () => {
    const a = LA.supersets[0].exercises;
    expect(finishKind(LA, { sets: { [a[0].id]: logged(a[0]) } })).toBe('partial');
  });
  test('skipping the optional banded leg extension still counts as full', () => {
    expect(finishKind(LB, { sets: allSets(LB) })).toBe('full');
  });
  test('circuit day: full when every round is done', () => {
    expect(finishKind(WORKOUT_PROGRAM.SHORT_1, { sets: {}, circuitRounds: { 'circuit-wed': 2 } })).toBe('full');
    expect(finishKind(WORKOUT_PROGRAM.SHORT_1, { sets: {}, circuitRounds: { 'circuit-wed': 1 } })).toBe('partial');
  });
  test('Sunday: full when any one activity is logged', () => {
    expect(finishKind(WORKOUT_PROGRAM.SHORT_3, { sets: {}, finisherDone: { 'walk-sun': { done: true, duration: 25 } } })).toBe('full');
    expect(finishKind(WORKOUT_PROGRAM.SHORT_3, { sets: {}, finisherDone: { 'boxing-hiit-sun': { done: true, duration: 15 } } })).toBe('full');
    expect(finishKind(WORKOUT_PROGRAM.SHORT_3, { sets: {}, finisherDone: {} })).toBe('partial');
  });
});

describe('roundsCompleted: drives the rest timer', () => {
  const [a1, a2] = LA.supersets[0].exercises;
  test('a round is done when every exercise in the pair has that many sets', () => {
    expect(roundsCompleted([a1, a2], { sets: { [a1.id]: logged(a1, 2), [a2.id]: logged(a2, 1) } })).toBe(1);
  });
  test('optional exercises do not hold up a round', () => {
    const [ext, walk] = LB.supersets[3].exercises;
    expect(roundsCompleted([ext, walk], { sets: { [walk.id]: logged(walk, 1) } })).toBe(1);
  });
});

describe('easy week', () => {
  const state = { startDate: '2026-12-07' };
  test('lasts seven days from the start date', () => {
    expect(easyWeekActive(state, new Date(2026, 11, 7, 9))).toBe(true);
    expect(easyWeekActive(state, new Date(2026, 11, 13, 22))).toBe(true);
    expect(easyWeekActive(state, new Date(2026, 11, 14, 6))).toBe(false);
    expect(easyWeekEndDate(state)).toBe('2026-12-13');
  });
  test('inactive with no state or after being ended early', () => {
    expect(easyWeekActive(null, new Date(2026, 11, 8))).toBe(false);
    expect(easyWeekActive({ ...state, endedDate: '2026-12-09' }, new Date(2026, 11, 10))).toBe(false);
  });
  test('weeks since the last easy week ended', () => {
    expect(weeksSinceEasyWeek({ startDate: '2026-10-05' }, [], new Date(2026, 11, 7))).toBe(8);
  });
  test('with no easy week yet, counts from the first session on this program', () => {
    const sessions = [
      { workoutId: 'FRI', startTime: new Date(2026, 9, 1).toISOString() },     // old program: ignored
      { workoutId: 'LOWER_A', startTime: new Date(2026, 9, 26).toISOString() },
    ];
    expect(weeksSinceEasyWeek(null, sessions, new Date(2026, 11, 7))).toBe(6);
  });
  test('nothing to count before the first session on this program', () => {
    expect(weeksSinceEasyWeek(null, [], new Date(2026, 11, 7))).toBe(0);
  });
});
