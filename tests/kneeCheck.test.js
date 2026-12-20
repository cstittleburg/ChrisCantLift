import { describe, test, expect } from 'vitest';
import { kneeCheckResult, morningCheckDue, kneeWarningFor, kneeLiftsToHoldBack } from '../src/utils/kneeCheck.js';
import { WORKOUT_PROGRAM } from '../src/data/workoutProgram.js';

const at = (y, m, d, h = 18) => new Date(y, m - 1, d, h).toISOString();
const session = (over) => ({ id: over.id || 's', workoutId: 'LOWER_A', status: 'completed', startTime: at(2026, 12, 7), ...over });

describe('kneeCheckResult: the plan\'s knee rule', () => {
  test('5/10 or less during, gone by morning: passes', () => {
    expect(kneeCheckResult(session({ kneePain: 5, kneeMorning: { value: 0 } }), [])).toEqual({ failed: false, pendingMorning: false, reasons: [] });
  });
  test('above 5/10 during: fails', () => {
    const r = kneeCheckResult(session({ kneePain: 6, kneeMorning: { value: 0 } }), []);
    expect(r.failed).toBe(true);
    expect(r.reasons).toEqual(['6/10 during the session']);
  });
  test('still there the next morning: fails', () => {
    const r = kneeCheckResult(session({ kneePain: 3, kneeMorning: { value: 2 } }), []);
    expect(r.failed).toBe(true);
    expect(r.reasons).toEqual(['still 2/10 the next morning']);
  });
  test('even 1/10 the next morning counts as not gone', () => {
    expect(kneeCheckResult(session({ kneePain: 2, kneeMorning: { value: 1 } }), []).failed).toBe(true);
  });
  test('morning not answered yet: not failed, but pending', () => {
    expect(kneeCheckResult(session({ kneePain: 4 }), [])).toEqual({ failed: false, pendingMorning: true, reasons: [] });
  });
  test('rising three sessions in a row on the same day: building, fails', () => {
    const prior = [session({ kneePain: 2 }), session({ kneePain: 3 })];
    const r = kneeCheckResult(session({ kneePain: 4, kneeMorning: { value: 0 } }), prior);
    expect(r.failed).toBe(true);
    expect(r.reasons).toEqual(['building: 2 → 3 → 4 over the last three']);
  });
  test('one rise after a flat week is not building', () => {
    const prior = [session({ kneePain: 3 }), session({ kneePain: 3 })];
    expect(kneeCheckResult(session({ kneePain: 4, kneeMorning: { value: 0 } }), prior).failed).toBe(false);
  });
  test('a session with no knee rating has nothing to check', () => {
    expect(kneeCheckResult(session({}), [])).toEqual({ failed: false, pendingMorning: false, reasons: [] });
  });
});

describe('morningCheckDue: ask "knees this morning?" the day after', () => {
  const now = new Date(2026, 11, 8, 7); // Tue Dec 8, 7am
  test('asks about yesterday\'s rated session', () => {
    const s = session({ id: 'mon', kneePain: 3 });
    expect(morningCheckDue([s], now)?.id).toBe('mon');
  });
  test('not on the same day as the session', () => {
    const s = session({ kneePain: 3, startTime: at(2026, 12, 8, 6) });
    expect(morningCheckDue([s], now)).toBe(null);
  });
  test('not once it has been answered', () => {
    expect(morningCheckDue([session({ kneePain: 3, kneeMorning: { value: 0 } })], now)).toBe(null);
  });
  test('not for sessions more than two days old (too late to be a next-morning answer)', () => {
    expect(morningCheckDue([session({ kneePain: 3, startTime: at(2026, 12, 5) })], now)).toBe(null);
  });
  test('not for sessions with no knee rating', () => {
    expect(morningCheckDue([session({})], now)).toBe(null);
  });
});

describe('kneeWarningFor: shown when starting the same workout again', () => {
  test('warns when the last session of this workout failed the knee check', () => {
    const sessions = [session({ id: 'a', kneePain: 7, kneeMorning: { value: 0 } })];
    const w = kneeWarningFor(sessions, 'LOWER_A');
    expect(w.reasons).toEqual(['7/10 during the session']);
    expect(w.sessionId).toBe('a');
  });
  test('no warning once a later session of this workout passed', () => {
    const sessions = [
      session({ id: 'a', kneePain: 7, startTime: at(2026, 11, 30) }),
      session({ id: 'b', kneePain: 2, kneeMorning: { value: 0 }, startTime: at(2026, 12, 7) }),
    ];
    expect(kneeWarningFor(sessions, 'LOWER_A')).toBe(null);
  });
  test('other workouts do not trigger it', () => {
    const sessions = [session({ id: 'a', kneePain: 7, workoutId: 'LOWER_B' })];
    expect(kneeWarningFor(sessions, 'LOWER_A')).toBe(null);
  });
});

describe('kneeLiftsToHoldBack: pending increases to cancel after a bad morning', () => {
  test('returns the knee-loading lifts of that workout', () => {
    expect(kneeLiftsToHoldBack(WORKOUT_PROGRAM.LOWER_A).sort()).toEqual(['bowflex-leg-extension-mon', 'petersen-step-up-mon', 'step-up-fri']);
    expect(kneeLiftsToHoldBack(WORKOUT_PROGRAM.LOWER_B).sort()).toEqual(['petersen-step-up-thu', 'pin-squat-high-thu', 'somersault-squat-thu']);
  });
});
