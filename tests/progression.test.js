import { describe, test, expect } from 'vitest';
import { checkProgression, nextWeight, easyWeekWeight, computeAdvances } from '../src/utils/progression.js';
import { WORKOUT_PROGRAM } from '../src/data/workoutProgram.js';

const sets = (...rows) => rows.map(([weight, reps, rir]) => ({ weight, reps, rir }));

const standard = { id: 'x', sets: 2, repsMin: 8, repsTarget: 10, type: 'weighted', progression: 'standard', increment: 5 };
const strict = { id: 's', sets: 2, repsTarget: 8, type: 'weighted', progression: 'strict', increment: 5 };

describe('standard rule: top of the range in total, average RIR 2+', () => {
  test('advances when every set reaches the top with RIR 2', () => {
    expect(checkProgression(standard, sets([50, 10, 2], [50, 10, 2]))).toBe('advance');
  });
  test('advances on total reps even if one set is short (11 + 9 = 20)', () => {
    expect(checkProgression(standard, sets([50, 11, 2], [50, 9, 2]))).toBe('advance');
  });
  test('holds when total reps fall short', () => {
    expect(checkProgression(standard, sets([50, 10, 2], [50, 9, 2]))).toBe(null);
  });
  test('holds when average RIR is under 2', () => {
    expect(checkProgression(standard, sets([50, 10, 2], [50, 10, 1]))).toBe(null);
  });
  test('holds until all sets are logged', () => {
    // 25 reps in one set beats the 20-rep total, so only the set count can hold it back
    expect(checkProgression(standard, sets([50, 25, 3]))).toBe(null);
  });
  test('exercises with no progression field use the standard rule', () => {
    const { progression, ...legacy } = standard;
    expect(checkProgression(legacy, sets([50, 10, 2], [50, 10, 2]))).toBe('advance');
  });
});

describe('strict rule (side bend, Jefferson curl): top of the range AND 3+ RIR on every set', () => {
  test('advances when every set hits the top with RIR 3+', () => {
    expect(checkProgression(strict, sets([20, 8, 3], [20, 8, 4]))).toBe('advance');
  });
  test('holds if any single set has RIR under 3, even with a high average', () => {
    expect(checkProgression(strict, sets([20, 8, 5], [20, 8, 2]))).toBe(null);
  });
  test('holds if any single set is short of the top, even when the total would pass', () => {
    expect(checkProgression(strict, sets([20, 9, 3], [20, 7, 3]))).toBe(null);
  });
  test('holds if RIR was not logged', () => {
    expect(checkProgression(strict, [{ weight: 20, reps: 8 }, { weight: 20, reps: 8 }])).toBe(null);
  });
});

describe('never advances', () => {
  test('progression "none" (plate twist)', () => {
    expect(checkProgression({ ...standard, progression: 'none' }, sets([10, 12, 4], [10, 12, 4]))).toBe(null);
  });
  test('reps-only and timed exercises', () => {
    expect(checkProgression({ ...standard, type: 'reps_only' }, [{ reps: 12 }, { reps: 12 }])).toBe(null);
    expect(checkProgression({ ...standard, type: 'weighted_timed' }, [{ weight: 70, seconds: 30 }, { weight: 70, seconds: 30 }])).toBe(null);
  });
  test('during an easy week', () => {
    expect(checkProgression(standard, sets([50, 10, 3], [50, 10, 3]), { easyWeek: true })).toBe(null);
  });
});

describe('weights', () => {
  test('next weight adds the exercise increment', () => {
    expect(nextWeight({ increment: 2.5 }, 40)).toBe(42.5);
    expect(nextWeight({ increment: 5 }, 135)).toBe(140);
  });
  test('next weight falls back to +5 when no increment is set', () => {
    expect(nextWeight({}, 100)).toBe(105);
  });
  test('easy week is about 20% lighter, rounded to the nearest increment', () => {
    expect(easyWeekWeight(135, 5)).toBe(110);   // 108 -> 110
    expect(easyWeekWeight(50, 2.5)).toBe(40);
    expect(easyWeekWeight(42.5, 2.5)).toBe(35); // 34 -> 35
  });
  test('easy week never goes below one increment', () => {
    expect(easyWeekWeight(5, 5)).toBe(5);
  });
  test('easy week with no weight stays empty', () => {
    expect(easyWeekWeight(null, 5)).toBe(null);
  });
});

describe('computeAdvances: what to pre-fill next time, after finishing a session', () => {
  const workout = WORKOUT_PROGRAM.LOWER_A;
  const full = (ex, weight, rir = 2) => Array.from({ length: ex.sets }, () => ({ weight, reps: ex.repsTarget, rir }));
  const byName = (name) => workout.supersets.flatMap(ss => ss.exercises).find(e => e.name === name);

  test('advances each qualifying lift by its own increment from the last weight', () => {
    const hip = byName('Hip thrust');
    const session = { sets: { [hip.id]: full(hip, 185) } };
    expect(computeAdvances(workout, session, { [hip.id]: 185 })).toEqual({ [hip.id]: 190 });
  });

  test('a knee rating above 5 holds back knee-loading lifts but not the others', () => {
    const step = byName('Step-up, 24" box');
    const hip = byName('Hip thrust');
    const session = { kneePain: 6, sets: { [step.id]: full(step, 40), [hip.id]: full(hip, 185) } };
    expect(computeAdvances(workout, session, { [step.id]: 40, [hip.id]: 185 })).toEqual({ [hip.id]: 190 });
  });

  test('a knee rating of 5 or less does not hold anything back', () => {
    const step = byName('Step-up, 24" box');
    const session = { kneePain: 5, sets: { [step.id]: full(step, 40) } };
    expect(computeAdvances(workout, session, { [step.id]: 40 })).toEqual({ [step.id]: 45 });
  });

  test('nothing advances in an easy-week session', () => {
    const hip = byName('Hip thrust');
    const session = { easyWeek: true, sets: { [hip.id]: full(hip, 145, 4) } };
    expect(computeAdvances(workout, session, { [hip.id]: 185 })).toEqual({});
  });

  test('a lift with no stored weight is skipped', () => {
    const hip = byName('Hip thrust');
    const session = { sets: { [hip.id]: full(hip, 185) } };
    expect(computeAdvances(workout, session, {})).toEqual({});
  });
});

describe('computeAdvances on Thursday: the Bowflex leg extension', () => {
  const workout = WORKOUT_PROGRAM.LOWER_B;
  const legExt = workout.supersets.flatMap(ss => ss.exercises).find(e => e.name === 'Bowflex leg extension');
  const full = (weight) => Array.from({ length: legExt.sets }, () => ({ weight, reps: legExt.repsTarget, rir: 2 }));

  test('goes up one 5 lb rod per side when every set reaches the top of the range', () => {
    const session = { kneePain: 2, sets: { [legExt.id]: full(20) } };
    expect(computeAdvances(workout, session, { [legExt.id]: 20 })).toEqual({ [legExt.id]: 25 });
  });

  test('is held back when knee pain goes above 5/10, like the other knee-loading lifts', () => {
    const session = { kneePain: 6, sets: { [legExt.id]: full(20) } };
    expect(computeAdvances(workout, session, { [legExt.id]: 20 })).toEqual({});
  });
});
