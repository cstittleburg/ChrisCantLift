// Checks src/data/workoutProgram.js against the plan Chris signed off on Dec 20, 2026
// (Bowflex week: Pair A, Pairs B and C, a three-lift Finisher, then the bike).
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
const group = (workoutId, label) => WORKOUT_PROGRAM[workoutId].supersets.find(ss => ss.label === label);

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

// [workout, group, name, sets, repsMin, repsTarget], in the order they're done
const PLAN = [
  ['LOWER_A', 'Pair A', 'RDL from the rack', 3, 6, 8],
  ['LOWER_A', 'Pair A', 'Bowflex leg extension', 3, 12, 15],
  ['LOWER_A', 'Pair B', 'Hip thrust', 2, 8, 10],
  ['LOWER_A', 'Pair B', 'Petersen step-up', 2, 10, 12],
  ['LOWER_A', 'Pair C', 'Step-up, 24" box', 2, 6, 8],
  ['LOWER_A', 'Pair C', 'Side-lying hip abduction', 2, 12, 15],
  ['LOWER_A', 'Finisher', 'Bowflex crunch', 3, 10, 12],
  ['LOWER_A', 'Finisher', 'Standing plate twist, light', 3, undefined, 8],
  ['LOWER_A', 'Finisher', 'Dead bug', 3, undefined, 8],

  ['UPPER_A', 'Pair A', 'Incline barbell bench', 3, 4, 6],
  ['UPPER_A', 'Pair A', 'Pull-ups', 3, 4, 6],
  ['UPPER_A', 'Pair B', 'Meadows row', 2, 6, 8],
  ['UPPER_A', 'Pair B', 'Landmine press, standing', 2, 8, 10],
  ['UPPER_A', 'Pair C', 'Bowflex single-arm row', 2, 8, 10],
  ['UPPER_A', 'Pair C', 'Face pull', 2, 12, 15],
  ['UPPER_A', 'Finisher', 'Overhead cable triceps extension', 3, 10, 12],
  ['UPPER_A', 'Finisher', 'Bowflex cable curl', 3, 10, 12],
  ['UPPER_A', 'Finisher', 'DB lateral raise', 3, 12, 15],

  ['LOWER_B', 'Pair A', 'Pin squat, pins one hole higher', 3, 6, 8],
  ['LOWER_B', 'Pair A', 'Suitcase hold', 3, undefined, undefined],
  ['LOWER_B', 'Pair B', 'Single-leg RDL', 2, 8, 10],
  ['LOWER_B', 'Pair B', 'Somersault squat', 2, 12, 15],
  ['LOWER_B', 'Pair C', 'Petersen step-up', 2, 10, 12],
  ['LOWER_B', 'Pair C', 'DB side bend, light', 2, undefined, 8],
  ['LOWER_B', 'Finisher', 'Copenhagen plank, knee on bench', 3, 12, 15],
  ['LOWER_B', 'Finisher', 'Banded lateral walk', 3, undefined, 12],
  ['LOWER_B', 'Finisher', 'DB shrug', 3, 10, 12],

  ['UPPER_B', 'Pair A', 'Flat bench', 3, 6, 8],
  ['UPPER_B', 'Pair A', 'Lat prayer pulldown', 3, 10, 12],
  ['UPPER_B', 'Pair B', 'Incline DB bench', 2, 8, 10],
  ['UPPER_B', 'Pair B', 'Chest-supported DB row', 2, 6, 8],
  ['UPPER_B', 'Pair C', 'Incline DB curl', 2, 8, 10],
  ['UPPER_B', 'Pair C', 'Face pull', 2, 12, 15],
  ['UPPER_B', 'Finisher', 'Cable pushdown', 3, 10, 12],
  ['UPPER_B', 'Finisher', 'Hammer curl', 3, 10, 12],
  ['UPPER_B', 'Finisher', 'Bowflex chest fly', 3, 12, 15],
];

describe('lifting days match the plan', () => {
  test.each(PLAN)('%s %s: %s is %i sets', (workoutId, label, name, sets, repsMin, repsTarget) => {
    const g = group(workoutId, label);
    expect(g, label).toBeDefined();
    const ex = g.exercises.find(e => e.name === name);
    expect(ex, name).toBeDefined();
    expect([ex.sets, ex.repsMin, ex.repsTarget]).toEqual([sets, repsMin, repsTarget]);
  });

  test('each lifting day is Pairs A, B and C (two lifts each), then a three-lift Finisher, in the planned order', () => {
    for (const id of LIFT_DAYS) {
      const w = WORKOUT_PROGRAM[id];
      expect(w.supersets.map(ss => ss.label), id).toEqual(['Pair A', 'Pair B', 'Pair C', 'Finisher']);
      for (const ss of w.supersets) {
        expect(ss.exercises.map(e => e.name), `${id} ${ss.label}`)
          .toEqual(PLAN.filter(r => r[0] === id && r[1] === ss.label).map(r => r[2]));
      }
    }
  });

  test('Pair A and the Finisher get 3 sets; Pairs B and C get 2', () => {
    for (const id of LIFT_DAYS) {
      for (const ss of WORKOUT_PROGRAM[id].supersets) {
        const expected = ss.label === 'Pair B' || ss.label === 'Pair C' ? 2 : 3;
        ss.exercises.forEach(e => expect(e.sets, `${id} ${e.name}`).toBe(expected));
      }
    }
  });

  test('nothing on a lifting day is optional', () => {
    for (const id of LIFT_DAYS) {
      pairExercises(WORKOUT_PROGRAM[id]).forEach(ex => expect(!!ex.optional, ex.name).toBe(false));
    }
  });

  test('a Finisher never has two Bowflex lifts, so the rods stay hooked for all three rounds', () => {
    for (const id of LIFT_DAYS) {
      const bowflex = group(id, 'Finisher').exercises.filter(e => e.equipment === 'bowflex');
      expect(bowflex.length, id).toBeLessThanOrEqual(1);
    }
  });
});

describe('rest: shown as text, no timer', () => {
  test('Pair A 2–3 min, Pairs B and C 1.5–2 min, the Finisher 30 s–1 min after each round', () => {
    const want = { 'Pair A': '2–3 min', 'Pair B': '1.5–2 min', 'Pair C': '1.5–2 min', Finisher: '30 s–1 min' };
    for (const id of LIFT_DAYS) {
      WORKOUT_PROGRAM[id].supersets.forEach(ss => expect(ss.rest, `${id} ${ss.label}`).toBe(want[ss.label]));
    }
  });

  test('circuits rest about 60 s', () => {
    for (const id of ['SHORT_1', 'SHORT_2']) {
      WORKOUT_PROGRAM[id].circuits.forEach(c => expect(c.rest).toBe('about 60 s'));
    }
  });

  test('no group or circuit carries timer seconds any more', () => {
    for (const id of PROGRAM_SEQUENCE) {
      const w = WORKOUT_PROGRAM[id];
      [...w.supersets, ...(w.circuits || [])].forEach(g => expect(g.restSeconds, `${id} ${g.label}`).toBeUndefined());
    }
  });
});

describe('how every session runs', () => {
  test('Monday to Saturday start with one Bowflex warm-up check-off; Sunday has none', () => {
    for (const id of PROGRAM_SEQUENCE.filter(i => i !== 'SHORT_3')) {
      expect(WORKOUT_PROGRAM[id].warmUp.map(e => e.name), id).toEqual(['Bowflex warm-up']);
    }
    expect(WORKOUT_PROGRAM.SHORT_3.warmUp || []).toEqual([]);
  });

  test('no bike warm-up and no warm-up-sets check-off', () => {
    for (const id of PROGRAM_SEQUENCE) {
      const names = (WORKOUT_PROGRAM[id].warmUp || []).map(e => e.name).join(' ');
      expect(names, id).not.toMatch(/Bike|Warm-up sets/);
    }
  });

  test('lifting days end with 10 min easy bike, after the Finisher', () => {
    for (const id of LIFT_DAYS) {
      expect(WORKOUT_PROGRAM[id].finisher.map(f => [f.name, f.note])).toEqual([['Bike', '10 min easy']]);
    }
  });
});

describe('short days', () => {
  test('Wed: three rounds of face pull, lateral raise, dead bug, suitcase hold; then the hip opener; then the bag', () => {
    const w = WORKOUT_PROGRAM.SHORT_1;
    expect(w.circuits).toHaveLength(1);
    const c = w.circuits[0];
    expect(c.rounds).toBe(3);
    expect(c.exercises.map(e => [e.name, e.perRound])).toEqual([
      ['Face pull', '15 reps'],
      ['DB lateral raise', '15 reps'],
      ['Dead bug', '8 each side'],
      ['Suitcase hold, heavy DB', '30 s each side'],
    ]);
    expect(w.supersets.map(ss => ss.exercises.map(e => e.name))).toEqual([['FB Hip Opener']]);
    expect(w.finisher.map(f => f.name)).toEqual(['Heavy bag']);
  });

  test('Sat: two rounds of the knee and hip circuit, optional Jefferson curl, the hip opener, then yoga', () => {
    const w = WORKOUT_PROGRAM.SHORT_2;
    const c = w.circuits[0];
    expect(c.rounds).toBe(2);
    expect(c.exercises.map(e => [e.name, e.perRound])).toEqual([
      ['Banded lateral walk', '12 steps each way'],
      ['Side-lying hip abduction', '15 each side'],
      ['Petersen step-up, light', '15 each leg'],
      ['Single-leg glute bridge', '10 each side'],
    ]);
    expect(w.supersets.map(ss => ss.exercises.map(e => e.name))).toEqual([['Jefferson curl'], ['FB Hip Opener']]);
    const jc = find('SHORT_2', 'Jefferson curl');
    expect([jc.sets, jc.repsMin, jc.repsTarget, jc.optional]).toEqual([2, 6, 8, true]);
    expect(w.finisher.map(f => f.name)).toEqual(['Yoga']);
  });

  test('Sun: the hip opener, then pick one of yoga, bike or walk; no other lifting', () => {
    const w = WORKOUT_PROGRAM.SHORT_3;
    expect(w.supersets.map(ss => ss.exercises.map(e => e.name))).toEqual([['FB Hip Opener']]);
    expect(w.circuits || []).toEqual([]);
    expect(w.pickOneFinisher).toBe(true);
    expect(w.finisher.map(f => f.name)).toEqual(['Yoga video', 'Easy bike', 'Walk']);
  });

  test('FB Hip Opener: one dumbbell, 2 × 6–8 each side, standard increases of 5 lb, required, on Wed, Sat and Sun only', () => {
    const days = PROGRAM_SEQUENCE.filter(id => pairExercises(WORKOUT_PROGRAM[id]).some(e => e.name === 'FB Hip Opener'));
    expect(days).toEqual(['SHORT_1', 'SHORT_2', 'SHORT_3']);
    for (const id of days) {
      const ex = find(id, 'FB Hip Opener');
      expect([ex.type, ex.sets, ex.repsMin, ex.repsTarget, ex.note, ex.progression, ex.increment, !!ex.optional])
        .toEqual([EXERCISE_TYPE.WEIGHTED, 2, 6, 8, 'each side', 'standard', 5, false]);
    }
  });
});

describe('Bowflex: Power Rods, logged per side, 5 lb lightest rod, 105 lb per side at most', () => {
  const bowflexLifts = () => PROGRAM_SEQUENCE.flatMap(id => pairExercises(WORKOUT_PROGRAM[id]).map(e => [id, e]))
    .filter(([, e]) => e.equipment === 'bowflex');

  test('the Bowflex lifts are the leg extension and crunch (Mon), single-arm row and cable curl (Tue), and chest fly (Fri)', () => {
    expect(bowflexLifts().map(([id, e]) => `${id}:${e.name}`)).toEqual([
      'LOWER_A:Bowflex leg extension', 'LOWER_A:Bowflex crunch',
      'UPPER_A:Bowflex single-arm row', 'UPPER_A:Bowflex cable curl',
      'UPPER_B:Bowflex chest fly',
    ]);
  });

  test('every Bowflex lift logs weight, reps and RIR, goes up 5 lb, tops out at 105, and says the weight is per side', () => {
    for (const [, ex] of bowflexLifts()) {
      expect(ex.type, ex.name).toBe(EXERCISE_TYPE.WEIGHTED);
      expect(ex.increment, ex.name).toBe(5);
      expect(ex.maxWeight, ex.name).toBe(105);
      expect(ex.cue, ex.name).toMatch(/per side/);
    }
  });

  test('leg extension: single leg, 2 s hold with the leg straight, starts at all the rods and never suggests more', () => {
    const ex = find('LOWER_A', 'Bowflex leg extension');
    expect(ex.note).toBe('each leg');
    expect(ex.cue).toMatch(/2 s/);
    expect(ex.cue).toMatch(/straight/);
    expect(ex.cue).toMatch(/105/);
    expect(ex.progression).toBe('none');
    expect(ex.kneeLoad).toBe(true);
  });

  test('single-arm row: cross-body from the mid-height pulley, each arm', () => {
    const ex = find('UPPER_A', 'Bowflex single-arm row');
    expect(ex.note).toBe('each arm');
    expect(ex.cue).toMatch(/[Cc]ross-body/);
    expect(ex.cue).toMatch(/mid-height/);
  });

  test('chest fly keeps the left-shoulder warning from the landmine press', () => {
    expect(find('UPPER_B', 'Bowflex chest fly').cue).toMatch(/left shoulder/);
  });
});

describe('other new lifts', () => {
  test('somersault squat: one dumbbell held close to the hips, heels raised, knee-loading, standard 5 lb steps', () => {
    const ex = find('LOWER_B', 'Somersault squat');
    expect(ex.type).toBe(EXERCISE_TYPE.WEIGHTED);
    expect(ex.cue).toMatch(/close to your hips/);
    expect(ex.cue).toMatch(/[Hh]eels raised/);
    expect([ex.kneeLoad, ex.progression, ex.increment]).toEqual([true, 'standard', 5]);
  });

  test('DB shrug: both hands at once, weight per hand', () => {
    expect(find('LOWER_B', 'DB shrug').cue).toMatch(/per hand/);
  });

  test('chest-supported DB row: weight per hand', () => {
    expect(find('UPPER_B', 'Chest-supported DB row').cue).toMatch(/per hand/);
  });
});

describe('exercise types and loading', () => {
  test('suitcase hold logs weight and seconds: 30 s each side', () => {
    const ex = find('LOWER_B', 'Suitcase hold');
    expect(ex.type).toBe(EXERCISE_TYPE.WEIGHTED_TIMED);
    expect(ex.secondsTarget).toBe(30);
    expect(ex.note).toMatch(/each side/);
  });

  test('pull-ups, Copenhagen plank and banded lateral walk log reps only', () => {
    for (const [id, name] of [['UPPER_A', 'Pull-ups'], ['LOWER_B', 'Copenhagen plank, knee on bench'], ['LOWER_B', 'Banded lateral walk']]) {
      expect(find(id, name).type, name).toBe(EXERCISE_TYPE.REPS_ONLY);
    }
  });

  test('pin-cable and landmine lifts go up 2.5 lb; every other weighted lift 5 lb', () => {
    const small = new Set([
      'Overhead cable triceps extension', 'Face pull', 'Lat prayer pulldown', 'Cable pushdown',
      'Meadows row', 'Landmine press, standing',
    ]);
    for (const id of PROGRAM_SEQUENCE) {
      for (const ex of pairExercises(WORKOUT_PROGRAM[id])) {
        if (ex.type !== EXERCISE_TYPE.WEIGHTED) continue;
        expect(ex.increment, ex.name).toBe(small.has(ex.name) ? 2.5 : 5);
      }
    }
  });

  test('progression: plate twist and leg extension never; side bend and Jefferson curl strict; the rest standard', () => {
    const never = ['Standing plate twist, light', 'Bowflex leg extension'];
    const strict = ['DB side bend, light', 'Jefferson curl'];
    for (const id of PROGRAM_SEQUENCE) {
      for (const ex of pairExercises(WORKOUT_PROGRAM[id])) {
        if (ex.type !== EXERCISE_TYPE.WEIGHTED) continue;
        const want = never.includes(ex.name) ? 'none' : strict.includes(ex.name) ? 'strict' : 'standard';
        expect(ex.progression, ex.name).toBe(want);
      }
    }
  });

  test('knee-loading lifts are flagged so a failed knee check can hold back their increases', () => {
    const flagged = PROGRAM_SEQUENCE.flatMap(id => pairExercises(WORKOUT_PROGRAM[id]).filter(e => e.kneeLoad).map(e => `${id}:${e.name}`));
    expect(flagged.sort()).toEqual([
      'LOWER_A:Bowflex leg extension', 'LOWER_A:Petersen step-up', 'LOWER_A:Step-up, 24" box',
      'LOWER_B:Petersen step-up', 'LOWER_B:Pin squat, pins one hole higher', 'LOWER_B:Somersault squat',
    ]);
  });
});

describe('IDs, history and carried-over weights', () => {
  test('every exercise ID is unique across the week', () => {
    const ids = PROGRAM_SEQUENCE.flatMap(id => allExercises(WORKOUT_PROGRAM[id]).map(e => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  // Unchanged lifts keep their ID, so last weight, PRs and history carry straight over,
  // even when they move to another day or group.
  test.each([
    ['LOWER_A', 'RDL from the rack', 'rack-rdl-mon'],
    ['LOWER_A', 'Dead bug', 'dead-bug-mon'],
    ['LOWER_A', 'Hip thrust', 'hip-thrust-fri'],
    ['LOWER_A', 'Petersen step-up', 'petersen-step-up-mon'],
    ['LOWER_A', 'Step-up, 24" box', 'step-up-fri'],
    ['LOWER_A', 'Side-lying hip abduction', 'side-lying-abduction-fri'],
    ['LOWER_A', 'Standing plate twist, light', 'standing-plate-twist-fri'],
    ['UPPER_A', 'Incline barbell bench', 'incline-bb-bench-sat'],
    ['UPPER_A', 'Pull-ups', 'pullup-sat'],
    ['UPPER_A', 'Meadows row', 'meadows-row-sat'],
    ['UPPER_A', 'Landmine press, standing', 'landmine-press-tue'],
    ['UPPER_A', 'Face pull', 'face-pull-tue'],
    ['UPPER_A', 'Overhead cable triceps extension', 'oh-cable-tricep-ext-thu'],
    ['UPPER_A', 'DB lateral raise', 'db-lateral-raise-tue'],
    ['LOWER_B', 'Pin squat, pins one hole higher', 'pin-squat-high-thu'],
    ['LOWER_B', 'Suitcase hold', 'suitcase-hold-thu'],
    ['LOWER_B', 'Single-leg RDL', 'sl-rdl-sun'],
    ['LOWER_B', 'Petersen step-up', 'petersen-step-up-thu'],
    ['LOWER_B', 'DB side bend, light', 'db-side-bend-sun'],
    ['LOWER_B', 'Copenhagen plank, knee on bench', 'copenhagen-plank-short-thu'],
    ['LOWER_B', 'Banded lateral walk', 'banded-lateral-walk-thu'],
    ['UPPER_B', 'Flat bench', 'flat-bench-wed'],
    ['UPPER_B', 'Lat prayer pulldown', 'lat-prayer-pulldown-mon'],
    ['UPPER_B', 'Incline DB bench', 'incline-db-bench-mon'],
    ['UPPER_B', 'Chest-supported DB row', 'cs-db-row-mon'],
    ['UPPER_B', 'Incline DB curl', 'incline-db-curl-sat'],
    ['UPPER_B', 'Face pull', 'face-pull-fri'],
    ['UPPER_B', 'Cable pushdown', 'cable-pushdown-tue'],
    ['UPPER_B', 'Hammer curl', 'hammer-curl-tue'],
    ['SHORT_2', 'Jefferson curl', 'jefferson-curl-sun'],
  ])('%s %s keeps ID %s', (workoutId, name, oldId) => {
    expect(find(workoutId, name).id).toBe(oldId);
  });

  test('new lifts start fresh: none reuses an ID from the live program', () => {
    const live = new Set(LIVE_DEC_2026_IDS);
    for (const [id, name] of [
      ['LOWER_A', 'Bowflex leg extension'], ['LOWER_A', 'Bowflex crunch'], ['UPPER_A', 'Bowflex single-arm row'],
      ['UPPER_A', 'Bowflex cable curl'], ['LOWER_B', 'Somersault squat'], ['LOWER_B', 'DB shrug'],
      ['UPPER_B', 'Bowflex chest fly'], ['SHORT_1', 'FB Hip Opener'],
    ]) {
      expect(live.has(find(id, name).id), name).toBe(false);
    }
  });

  // Every logged lift in the live Dec 2026 program (main, before the Bowflex week),
  // so History and Progress can still name its past sets.
  const LIVE_DEC_2026_IDS = [
    'rack-rdl-mon', 'dead-bug-mon', 'step-up-fri', 'decline-reverse-crunch-mon', 'hip-thrust-fri', 'petersen-step-up-mon',
    'side-lying-abduction-fri', 'standing-plate-twist-fri', 'incline-bb-bench-sat', 'pullup-sat', 'meadows-row-sat',
    'landmine-press-tue', 'incline-db-curl-sat', 'db-lateral-raise-tue', 'oh-cable-tricep-ext-thu', 'face-pull-tue',
    'pin-squat-high-thu', 'suitcase-hold-thu', 'sl-rdl-sun', 'copenhagen-plank-short-thu', 'petersen-step-up-thu',
    'db-side-bend-sun', 'banded-leg-extension-thu', 'banded-lateral-walk-thu', 'flat-bench-wed', 'cs-t-bar-row-fri',
    'incline-db-bench-mon', 'lat-prayer-pulldown-mon', 'ez-bar-curl-fri', 'cable-pushdown-tue', 'hammer-curl-tue',
    'face-pull-fri', 'jefferson-curl-sun',
  ];

  // Every ID from the Oct–Dec 2026 program, for the same reason.
  const PREVIOUS_PROGRAM_IDS = [
    'rdl-fri', 'standing-plate-twist-fri', 'step-up-fri', 'lying-leg-raise-fri', 'hip-thrust-fri', 'side-lying-abduction-fri', 'fri-bag', 'fri-work-ride',
    'incline-bb-bench-sat', 'pullup-sat', 'meadows-row-sat', 'assisted-dips-sat', 'incline-db-curl-sat', 'incline-db-flye-sat', 'sat-bike',
    'half-squat-pins-sun', 'db-side-bend-sun', 'sl-rdl-sun', 'jefferson-curl-sun', 'step-up-sun', 'copenhagen-plank-sun', 'sun-bike',
    'incline-db-bench-mon', 'bb-row-mon', 'cs-db-row-mon', 'lat-prayer-pulldown-mon', 'bb-curl-mon', 'bb-oh-tricep-ext-mon', 'mon-bag', 'mon-work-ride',
    'hammer-curl-tue', 'cable-pushdown-tue', 'jefferson-curl-tue', 'tue-cardio',
    'flat-bench-wed', 't-bar-row-wed', 'wed-cardio',
    'incline-db-curl-thu', 'oh-cable-tricep-ext-thu', 'copenhagen-plank-thu', 'thu-cardio',
  ];

  test.each([
    ['live Dec 2026 program', LIVE_DEC_2026_IDS],
    ['Oct–Dec 2026 program', PREVIOUS_PROGRAM_IDS],
  ])('every ID from the %s is still in the program or in RETIRED_EXERCISES', (_, ids) => {
    const current = new Set(PROGRAM_SEQUENCE.flatMap(id => allExercises(WORKOUT_PROGRAM[id]).map(e => e.id)));
    expect(ids.filter(id => !current.has(id) && !RETIRED_EXERCISES[id])).toEqual([]);
  });

  test('swapped-out lifts keep readable names', () => {
    expect(RETIRED_EXERCISES['ez-bar-curl-fri']).toMatch(/EZ-bar curl/i);
    expect(RETIRED_EXERCISES['decline-reverse-crunch-mon']).toMatch(/reverse crunch/i);
    expect(RETIRED_EXERCISES['cs-t-bar-row-fri']).toMatch(/T-bar row/i);
    expect(RETIRED_EXERCISES['banded-leg-extension-thu']).toMatch(/banded leg extension/i);
  });
});

describe('exercise guides', () => {
  test('lifts with a guide resolve to it, circuits included', () => {
    const expected = {
      'Dead bug': 'dead-bug',
      'Petersen step-up': 'petersen-step-up',
      'Petersen step-up, light': 'petersen-step-up',
      'Copenhagen plank, knee on bench': 'copenhagen-plank',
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

  test('Bowflex leg extension and Bowflex crunch show no guide: the banded and decline-bench steps would be wrong', () => {
    expect(getExerciseGuide(find('LOWER_A', 'Bowflex leg extension').id)).toBeFalsy();
    expect(getExerciseGuide(find('LOWER_A', 'Bowflex crunch').id)).toBeFalsy();
  });
});
