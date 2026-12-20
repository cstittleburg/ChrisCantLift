// Checks src/data/workoutProgram.js against "Revised Training Week — Dec 2026".
import { describe, test, expect } from 'vitest';
import {
  WORKOUT_PROGRAM, PROGRAM_SEQUENCE, RETIRED_EXERCISES, EXERCISE_TYPE, workoutIdForDate,
} from '../src/data/workoutProgram.js';
import { getExerciseGuide } from '../src/data/exerciseGuides.js';

const LIFT_DAYS = ['LOWER_A', 'UPPER_A', 'LOWER_B', 'UPPER_B'];
const pairExercises = (w) => w.supersets.flatMap(ss => ss.exercises);
const circuitExercises = (w) => (w.circuits || []).flatMap(c => c.exercises);
const allExercises = (w) => [
  ...(w.warmUp || []), ...pairExercises(w), ...circuitExercises(w), ...(w.finisher || []),
];
const find = (workoutId, name) => {
  const ex = [...pairExercises(WORKOUT_PROGRAM[workoutId]), ...circuitExercises(WORKOUT_PROGRAM[workoutId])]
    .find(e => e.name === name);
  if (!ex) throw new Error(`${workoutId}: no exercise named "${name}"`);
  return ex;
};

describe('the week', () => {
  test('runs Monday to Sunday in the planned order', () => {
    expect(PROGRAM_SEQUENCE).toEqual(['LOWER_A', 'UPPER_A', 'SHORT_1', 'LOWER_B', 'UPPER_B', 'SHORT_2', 'SHORT_3']);
    expect(PROGRAM_SEQUENCE.map(id => WORKOUT_PROGRAM[id].day)).toEqual(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']);
  });

  test('each weekday picks its workout', () => {
    // Dec 7, 2026 is a Monday
    const days = [7, 8, 9, 10, 11, 12, 13].map(d => workoutIdForDate(new Date(2026, 11, d)));
    expect(days).toEqual(PROGRAM_SEQUENCE);
  });

  test('new workout IDs do not reuse old day codes, so past sessions keep their own labels', () => {
    for (const old of ['FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU']) {
      expect(WORKOUT_PROGRAM[old]).toBeUndefined();
    }
  });

  test('knee check runs on the two lower days only', () => {
    const withCheck = PROGRAM_SEQUENCE.filter(id => WORKOUT_PROGRAM[id].kneeCheck);
    expect(withCheck).toEqual(['LOWER_A', 'LOWER_B']);
  });
});

// [workout, pair letter, name, sets, repsMin, repsTarget]
const PLAN = [
  ['LOWER_A', 'A', 'RDL from the rack', 3, 6, 8],
  ['LOWER_A', 'A', 'Dead bug', 3, undefined, 8],
  ['LOWER_A', 'B', 'Step-up, 24" box', 2, 6, 8],
  ['LOWER_A', 'B', 'Decline reverse crunch', 2, 10, 12],
  ['LOWER_A', 'C', 'Hip thrust', 2, 8, 10],
  ['LOWER_A', 'C', 'Petersen step-up', 2, 10, 12],
  ['LOWER_A', 'D', 'Side-lying hip abduction', 2, 12, 15],
  ['LOWER_A', 'D', 'Standing plate twist, light', 2, undefined, 8],

  ['UPPER_A', 'A', 'Incline barbell bench', 3, 4, 6],
  ['UPPER_A', 'A', 'Pull-ups', 3, 4, 6],
  ['UPPER_A', 'B', 'Meadows row', 2, 6, 8],
  ['UPPER_A', 'B', 'Landmine press, standing', 2, 8, 10],
  ['UPPER_A', 'C', 'Incline DB curl', 2, 8, 10],
  ['UPPER_A', 'C', 'DB lateral raise', 2, 12, 15],
  ['UPPER_A', 'D', 'Overhead cable triceps extension', 2, 10, 12],
  ['UPPER_A', 'D', 'Face pull', 2, 12, 15],

  ['LOWER_B', 'A', 'Pin squat, pins one hole higher', 3, 6, 8],
  ['LOWER_B', 'A', 'Suitcase hold', 3, undefined, undefined],
  ['LOWER_B', 'B', 'Single-leg RDL', 2, 8, 10],
  ['LOWER_B', 'B', 'Copenhagen plank, knee on bench', 2, 12, 15],
  ['LOWER_B', 'C', 'Petersen step-up', 2, 10, 12],
  ['LOWER_B', 'C', 'DB side bend, light', 2, undefined, 8],
  ['LOWER_B', 'D', 'Bowflex leg extension', 2, 12, 15],
  ['LOWER_B', 'D', 'Banded lateral walk', 2, undefined, 12],

  ['UPPER_B', 'A', 'Flat bench', 3, 6, 8],
  ['UPPER_B', 'A', 'Chest-supported DB row', 3, 6, 8],
  ['UPPER_B', 'B', 'Incline DB bench', 2, 8, 10],
  ['UPPER_B', 'B', 'Lat prayer pulldown', 2, 10, 12],
  ['UPPER_B', 'C', 'EZ-bar curl', 2, 8, 10],
  ['UPPER_B', 'C', 'Cable pushdown', 2, 10, 12],
  ['UPPER_B', 'D', 'Hammer curl', 2, 10, 12],
  ['UPPER_B', 'D', 'Face pull', 2, 12, 15],
];

describe('lifting days match the plan', () => {
  test.each(PLAN)('%s pair %s: %s is %i sets', (workoutId, letter, name, sets, repsMin, repsTarget) => {
    const w = WORKOUT_PROGRAM[workoutId];
    const pair = w.supersets.find(ss => ss.label === `Pair ${letter}`);
    expect(pair, `Pair ${letter}`).toBeDefined();
    const ex = pair.exercises.find(e => e.name === name);
    expect(ex, name).toBeDefined();
    expect(ex.sets).toBe(sets);
    expect(ex.repsMin).toBe(repsMin);
    expect(ex.repsTarget).toBe(repsTarget);
  });

  test('each lifting day has exactly the planned exercises, two per pair, pairs A to D', () => {
    for (const id of LIFT_DAYS) {
      const w = WORKOUT_PROGRAM[id];
      expect(w.supersets.map(ss => ss.label)).toEqual(['Pair A', 'Pair B', 'Pair C', 'Pair D']);
      w.supersets.forEach(ss => expect(ss.exercises).toHaveLength(2));
      expect(pairExercises(w).map(e => e.name).sort())
        .toEqual(PLAN.filter(r => r[0] === id).map(r => r[2]).sort());
    }
  });

  test('suitcase hold logs weight and seconds: 30 s each side', () => {
    const ex = find('LOWER_B', 'Suitcase hold');
    expect(ex.type).toBe(EXERCISE_TYPE.WEIGHTED_TIMED);
    expect(ex.secondsTarget).toBe(30);
    expect(ex.note).toMatch(/each side/);
  });

  test('Bowflex leg extension is optional; everything else on lifting days is not', () => {
    for (const id of LIFT_DAYS) {
      for (const ex of pairExercises(WORKOUT_PROGRAM[id])) {
        expect(!!ex.optional, ex.name).toBe(ex.name === 'Bowflex leg extension');
      }
    }
  });
});

describe('short days', () => {
  test('Wed: two rounds of face pull, lateral raise, dead bug, suitcase hold, then the bag', () => {
    const w = WORKOUT_PROGRAM.SHORT_1;
    expect(w.supersets).toEqual([]);
    expect(w.circuits).toHaveLength(1);
    const c = w.circuits[0];
    expect(c.rounds).toBe(2);
    expect(c.exercises.map(e => [e.name, e.perRound])).toEqual([
      ['Face pull', '15 reps'],
      ['DB lateral raise', '15 reps'],
      ['Dead bug', '8 each side'],
      ['Suitcase hold, heavy DB', '30 s each side'],
    ]);
    expect(w.finisher.map(f => f.name)).toEqual(['Heavy bag']);
  });

  test('Sat: two rounds of the knee and hip circuit, optional Jefferson curl, then yoga', () => {
    const w = WORKOUT_PROGRAM.SHORT_2;
    const c = w.circuits[0];
    expect(c.rounds).toBe(2);
    expect(c.exercises.map(e => [e.name, e.perRound])).toEqual([
      ['Banded lateral walk', '12 steps each way'],
      ['Side-lying hip abduction', '15 each side'],
      ['Petersen step-up, light', '15 each leg'],
      ['Single-leg glute bridge', '10 each side'],
    ]);
    expect(w.supersets).toHaveLength(1);
    const [jc] = w.supersets[0].exercises;
    expect(jc.name).toBe('Jefferson curl');
    expect([jc.sets, jc.repsMin, jc.repsTarget, jc.optional]).toEqual([2, 6, 8, true]);
    expect(w.finisher.map(f => f.name)).toEqual(['Yoga']);
  });

  test('Sun: no lifting, pick one of yoga, bike or walk', () => {
    const w = WORKOUT_PROGRAM.SHORT_3;
    expect(w.supersets).toEqual([]);
    expect(w.circuits || []).toEqual([]);
    expect(w.pickOneFinisher).toBe(true);
    expect(w.finisher.map(f => f.name)).toEqual(['Yoga video', 'Easy bike', 'Walk']);
  });
});

describe('how every session runs', () => {
  test('every session but Sunday starts with 5 minutes on the bike', () => {
    for (const id of PROGRAM_SEQUENCE.filter(i => i !== 'SHORT_3')) {
      expect(WORKOUT_PROGRAM[id].warmUp[0].name, id).toMatch(/Bike, 5 min/);
    }
  });

  test('lifting days add warm-up sets before Pair A and end with 10 min easy bike', () => {
    for (const id of LIFT_DAYS) {
      const w = WORKOUT_PROGRAM[id];
      expect(w.warmUp.map(e => e.name)).toContain('Warm-up sets');
      expect(w.finisher.map(f => [f.name, f.note])).toEqual([['Bike', '10 min easy']]);
    }
  });

  test('pairs rest 90 s by default, circuits 60 s', () => {
    for (const id of PROGRAM_SEQUENCE) {
      const w = WORKOUT_PROGRAM[id];
      w.supersets.forEach(ss => expect(ss.restSeconds, `${id} ${ss.label}`).toBe(90));
      (w.circuits || []).forEach(c => expect(c.restSeconds).toBe(60));
    }
  });
});

describe('exercise types and loading', () => {
  test('dead bug and Petersen step-up log weight, reps and RIR', () => {
    for (const [id, name] of [['LOWER_A', 'Dead bug'], ['LOWER_A', 'Petersen step-up'], ['LOWER_B', 'Petersen step-up']]) {
      expect(find(id, name).type).toBe(EXERCISE_TYPE.WEIGHTED);
    }
  });

  test('Copenhagen plank, reverse crunch, banded work and pull-ups log reps only', () => {
    for (const [id, name] of [
      ['LOWER_B', 'Copenhagen plank, knee on bench'], ['LOWER_A', 'Decline reverse crunch'],
      ['LOWER_B', 'Banded lateral walk'], ['UPPER_A', 'Pull-ups'],
    ]) {
      expect(find(id, name).type, name).toBe(EXERCISE_TYPE.REPS_ONLY);
    }
  });

  test('cable (plates on a loading pin) and landmine lifts go up 2.5 lb; other weighted lifts 5 lb', () => {
    const small = new Set([
      'Overhead cable triceps extension', 'Face pull', 'Lat prayer pulldown', 'Cable pushdown',
      'Meadows row', 'Landmine press, standing',
    ]);
    for (const id of LIFT_DAYS) {
      for (const ex of pairExercises(WORKOUT_PROGRAM[id])) {
        if (ex.type !== EXERCISE_TYPE.WEIGHTED) continue;
        expect(ex.increment, ex.name).toBe(small.has(ex.name) ? 2.5 : 5);
      }
    }
    expect(WORKOUT_PROGRAM.SHORT_2.supersets[0].exercises[0].increment).toBe(5);
  });

  test('progression: plate twist never; side bend and Jefferson curl strict; the rest standard', () => {
    const modes = {};
    for (const id of PROGRAM_SEQUENCE) {
      for (const ex of pairExercises(WORKOUT_PROGRAM[id])) {
        if (ex.type === EXERCISE_TYPE.WEIGHTED) modes[ex.name] = ex.progression;
      }
    }
    expect(modes['Standing plate twist, light']).toBe('none');
    expect(modes['DB side bend, light']).toBe('strict');
    expect(modes['Jefferson curl']).toBe('strict');
    const others = Object.entries(modes).filter(([n]) =>
      !['Standing plate twist, light', 'DB side bend, light', 'Jefferson curl'].includes(n));
    others.forEach(([n, m]) => expect(m, n).toBe('standard'));
  });

  test('knee-loading lifts are flagged so a failed knee check can hold back their increases', () => {
    const flagged = LIFT_DAYS.flatMap(id => pairExercises(WORKOUT_PROGRAM[id]).filter(e => e.kneeLoad).map(e => `${id}:${e.name}`));
    expect(flagged.sort()).toEqual([
      'LOWER_A:Petersen step-up', 'LOWER_A:Step-up, 24" box',
      'LOWER_B:Bowflex leg extension', 'LOWER_B:Petersen step-up', 'LOWER_B:Pin squat, pins one hole higher',
    ]);
  });
});

describe('IDs, history and carried-over weights', () => {
  test('every exercise ID is unique across the week', () => {
    const ids = PROGRAM_SEQUENCE.flatMap(id => allExercises(WORKOUT_PROGRAM[id]).map(e => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  // Unchanged lifts keep their old ID, so last weight, PRs and history carry straight over.
  test.each([
    ['LOWER_A', 'Step-up, 24" box', 'step-up-fri'],
    ['LOWER_A', 'Hip thrust', 'hip-thrust-fri'],
    ['LOWER_A', 'Side-lying hip abduction', 'side-lying-abduction-fri'],
    ['LOWER_A', 'Standing plate twist, light', 'standing-plate-twist-fri'],
    ['UPPER_A', 'Incline barbell bench', 'incline-bb-bench-sat'],
    ['UPPER_A', 'Pull-ups', 'pullup-sat'],
    ['UPPER_A', 'Meadows row', 'meadows-row-sat'],
    ['UPPER_A', 'Incline DB curl', 'incline-db-curl-sat'],
    ['UPPER_A', 'Overhead cable triceps extension', 'oh-cable-tricep-ext-thu'],
    ['LOWER_B', 'Single-leg RDL', 'sl-rdl-sun'],
    ['LOWER_B', 'DB side bend, light', 'db-side-bend-sun'],
    ['UPPER_B', 'Flat bench', 'flat-bench-wed'],
    // Back from the Oct–Dec 2026 program, same 3 × 6–8, so its last weight and history return with it
    ['UPPER_B', 'Chest-supported DB row', 'cs-db-row-mon'],
    ['UPPER_B', 'Incline DB bench', 'incline-db-bench-mon'],
    ['UPPER_B', 'Lat prayer pulldown', 'lat-prayer-pulldown-mon'],
    ['UPPER_B', 'Cable pushdown', 'cable-pushdown-tue'],
    ['UPPER_B', 'Hammer curl', 'hammer-curl-tue'],
    ['SHORT_2', 'Jefferson curl', 'jefferson-curl-sun'],
  ])('%s %s keeps ID %s', (workoutId, name, oldId) => {
    expect(find(workoutId, name).id).toBe(oldId);
  });

  test('changed lifts start fresh with new IDs', () => {
    expect(find('LOWER_A', 'RDL from the rack').id).not.toBe('rdl-fri');
    expect(find('LOWER_B', 'Pin squat, pins one hole higher').id).not.toBe('half-squat-pins-sun');
    // Rod pounds aren't band or plate pounds, so the Bowflex version starts its own history
    expect(find('LOWER_B', 'Bowflex leg extension').id).not.toBe('banded-leg-extension-thu');
    expect(find('LOWER_B', 'Copenhagen plank, knee on bench').id).not.toMatch(/^copenhagen-plank-(sun|thu)$/);
  });

  // Every ID from the Oct–Dec 2026 program, so History can still name past sets.
  const PREVIOUS_PROGRAM_IDS = [
    'rdl-fri', 'standing-plate-twist-fri', 'step-up-fri', 'lying-leg-raise-fri', 'hip-thrust-fri', 'side-lying-abduction-fri', 'fri-bag', 'fri-work-ride',
    'incline-bb-bench-sat', 'pullup-sat', 'meadows-row-sat', 'assisted-dips-sat', 'incline-db-curl-sat', 'incline-db-flye-sat', 'sat-bike',
    'half-squat-pins-sun', 'db-side-bend-sun', 'sl-rdl-sun', 'jefferson-curl-sun', 'step-up-sun', 'copenhagen-plank-sun', 'sun-bike',
    'incline-db-bench-mon', 'bb-row-mon', 'cs-db-row-mon', 'lat-prayer-pulldown-mon', 'bb-curl-mon', 'bb-oh-tricep-ext-mon', 'mon-bag', 'mon-work-ride',
    'hammer-curl-tue', 'cable-pushdown-tue', 'jefferson-curl-tue', 'tue-cardio',
    'flat-bench-wed', 't-bar-row-wed', 'wed-cardio',
    'incline-db-curl-thu', 'oh-cable-tricep-ext-thu', 'copenhagen-plank-thu', 'thu-cardio',
  ];

  test('every exercise from the previous program is still in the program or in RETIRED_EXERCISES', () => {
    const current = new Set(PROGRAM_SEQUENCE.flatMap(id => allExercises(WORKOUT_PROGRAM[id]).map(e => e.id)));
    const lost = PREVIOUS_PROGRAM_IDS.filter(id => !current.has(id) && !RETIRED_EXERCISES[id]);
    expect(lost).toEqual([]);
  });
});

describe('exercise guides', () => {
  test('every new exercise with a guide resolves to it, circuits included', () => {
    const expected = {
      'Dead bug': 'dead-bug',
      'Petersen step-up': 'petersen-step-up',
      'Petersen step-up, light': 'petersen-step-up',
      'Copenhagen plank, knee on bench': 'copenhagen-plank',
      'Decline reverse crunch': 'decline-reverse-crunch',
    };
    const seen = new Set();
    for (const id of PROGRAM_SEQUENCE) {
      for (const ex of [...pairExercises(WORKOUT_PROGRAM[id]), ...circuitExercises(WORKOUT_PROGRAM[id])]) {
        if (!expected[ex.name]) continue;
        expect(getExerciseGuide(ex.id)?.id, `${id} ${ex.name}`).toBe(expected[ex.name]);
        seen.add(ex.name);
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(expected).sort());
  });
});

describe('Bowflex (Dec 2026): Power Rods, logged per side, 5 lb lightest rod', () => {
  const bowflexLifts = () => LIFT_DAYS.flatMap(id => pairExercises(WORKOUT_PROGRAM[id]))
    .filter(e => e.equipment === 'bowflex');

  test('every Bowflex lift logs weight, reps and RIR, goes up 5 lb, and says the weight is per side', () => {
    const lifts = bowflexLifts();
    expect(lifts.map(e => e.name)).toContain('Bowflex leg extension');
    for (const ex of lifts) {
      expect(ex.type, ex.name).toBe(EXERCISE_TYPE.WEIGHTED);
      expect(ex.increment, ex.name).toBe(5);
      expect(ex.cue, ex.name).toMatch(/per side/);
    }
  });

  test('Thu Pair D: Bowflex leg extension replaces the banded one and uses the standard rule', () => {
    const ex = find('LOWER_B', 'Bowflex leg extension');
    expect(ex.equipment).toBe('bowflex');
    expect(ex.progression).toBe('standard');
    expect(ex.kneeLoad).toBe(true);
    expect(() => find('LOWER_B', 'Banded leg extension')).toThrow();
  });

  test('Bowflex leg extension keeps the kneecap-friendly range: 90° to about 45° of bend, no lockout', () => {
    const { cue } = find('LOWER_B', 'Bowflex leg extension');
    expect(cue).toMatch(/90°/);
    expect(cue).toMatch(/45°/);
    expect(cue).toMatch(/lock out/);
  });

  test('Bowflex leg extension shows no How-to guide: the banded setup steps would be wrong on the machine', () => {
    expect(getExerciseGuide(find('LOWER_B', 'Bowflex leg extension').id)).toBeFalsy();
  });

  test('Fri Pair A: chest-supported DB row replaces the T-bar row, per hand, 5 lb steps', () => {
    const ex = find('UPPER_B', 'Chest-supported DB row');
    expect(ex.type).toBe(EXERCISE_TYPE.WEIGHTED);
    expect(ex.increment).toBe(5);
    expect(ex.cue).toMatch(/per hand/);
    expect(() => find('UPPER_B', 'Chest-supported T-bar row')).toThrow();
  });

  test('swapped-out lifts keep their names for History and Progress', () => {
    expect(RETIRED_EXERCISES['banded-leg-extension-thu']).toMatch(/banded leg extension/i);
    expect(RETIRED_EXERCISES['cs-t-bar-row-fri']).toMatch(/T-bar row/i);
  });
});
