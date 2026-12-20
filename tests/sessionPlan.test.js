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

const WED = WORKOUT_PROGRAM.SHORT_1;
const SAT = WORKOUT_PROGRAM.SHORT_2;
const SUN = WORKOUT_PROGRAM.SHORT_3;
const hipOf = (w) => w.supersets.flatMap(ss => ss.exercises).find(e => e.name === 'FB Hip Opener');

describe('applyEasyWeek: one set fewer everywhere', () => {
  test('Pair A drops from 3 to 2 sets, Pairs B and C from 2 to 1, the Finisher from 3 rounds to 2', () => {
    const easy = applyEasyWeek(LA);
    expect(easy.supersets.map(ss => ss.exercises.map(e => e.sets))).toEqual([[2, 2], [1, 1], [1, 1], [2, 2, 2]]);
  });
  test('circuits lose a round: Wednesday 3 to 2, Saturday 2 to 1', () => {
    expect(applyEasyWeek(WED).circuits[0].rounds).toBe(2);
    expect(applyEasyWeek(SAT).circuits[0].rounds).toBe(1);
  });
  test('the hip opener drops from 2 sets to 1', () => {
    expect(hipOf(applyEasyWeek(SUN)).sets).toBe(1);
  });
  test('does not change the program itself', () => {
    applyEasyWeek(LA);
    expect(LA.supersets[0].exercises[0].sets).toBe(3);
  });
});

describe('sessionProgress', () => {
  test('lifting days count prescribed sets: 23 (3+3, 2+2, 2+2, then 3+3+3)', () => {
    expect(sessionProgress(LB, { sets: {} })).toEqual({ done: 0, total: 23, unit: 'sets' });
  });
  test('extra sets past the prescription do not count twice', () => {
    const rdl = LA.supersets[0].exercises[0];
    expect(sessionProgress(LA, { sets: { [rdl.id]: logged(rdl, 5) } }).done).toBe(3);
  });
  test('Wednesday counts circuit rounds and hip-opener sets together', () => {
    expect(sessionProgress(WED, { sets: {}, circuitRounds: { 'circuit-wed': 1 } }))
      .toEqual({ done: 1, total: 5, unit: 'sets & rounds' });
  });
  test('Saturday leaves out the optional Jefferson curl', () => {
    expect(sessionProgress(SAT, { sets: {}, circuitRounds: {} }))
      .toEqual({ done: 0, total: 4, unit: 'sets & rounds' });
  });
  test('Sunday counts the hip-opener sets', () => {
    expect(sessionProgress(SUN, { sets: {} })).toEqual({ done: 0, total: 2, unit: 'sets' });
  });
});

describe('finishKind: what a finished session counts as', () => {
  test('everything done: full', () => {
    expect(finishKind(LA, { sets: allSets(LA) })).toBe('full');
    expect(finishKind(LB, { sets: allSets(LB) })).toBe('full');
  });
  test('Pair A done and nothing else: minimum, which counts as done', () => {
    const a = LA.supersets[0].exercises;
    expect(finishKind(LA, { sets: { [a[0].id]: logged(a[0]), [a[1].id]: logged(a[1]) } })).toBe('minimum');
  });
  test('less than Pair A: partial', () => {
    const a = LA.supersets[0].exercises;
    expect(finishKind(LA, { sets: { [a[0].id]: logged(a[0]) } })).toBe('partial');
  });
  test('Wednesday: full only when every circuit round AND the hip opener are done', () => {
    const hip = hipOf(WED);
    expect(finishKind(WED, { sets: { [hip.id]: logged(hip) }, circuitRounds: { 'circuit-wed': 3 } })).toBe('full');
    expect(finishKind(WED, { sets: {}, circuitRounds: { 'circuit-wed': 3 } })).toBe('partial');
    expect(finishKind(WED, { sets: { [hip.id]: logged(hip) }, circuitRounds: { 'circuit-wed': 2 } })).toBe('partial');
  });
  test('a short day has no "minimum": the hip opener alone is partial', () => {
    const hip = hipOf(WED);
    expect(finishKind(WED, { sets: { [hip.id]: logged(hip) }, circuitRounds: {} })).toBe('partial');
  });
  test('Saturday: skipping the optional Jefferson curl still counts as full', () => {
    const hip = hipOf(SAT);
    expect(finishKind(SAT, { sets: { [hip.id]: logged(hip) }, circuitRounds: { 'circuit-sat': 2 } })).toBe('full');
  });
  test('Sunday: full needs the hip opener and one activity', () => {
    const hip = hipOf(SUN);
    const walk = { 'walk-sun': { done: true, duration: 25 } };
    expect(finishKind(SUN, { sets: { [hip.id]: logged(hip) }, finisherDone: walk })).toBe('full');
    expect(finishKind(SUN, { sets: {}, finisherDone: walk })).toBe('partial');
    expect(finishKind(SUN, { sets: { [hip.id]: logged(hip) }, finisherDone: {} })).toBe('partial');
  });
});

describe('roundsCompleted: the round counter on a group', () => {
  const [a1, a2] = LA.supersets[0].exercises;
  test('a round is done when every exercise in the group has that many sets', () => {
    expect(roundsCompleted([a1, a2], { sets: { [a1.id]: logged(a1, 2), [a2.id]: logged(a2, 1) } })).toBe(1);
  });
  test('optional exercises do not hold up a round', () => {
    const opt = { id: 'opt', sets: 2, optional: true };
    const req = { id: 'req', sets: 2 };
    expect(roundsCompleted([opt, req], { sets: { req: logged(req, 1) } })).toBe(1);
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
