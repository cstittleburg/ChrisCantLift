// Weekly plan: the Bowflex week, signed off Dec 20, 2026. Monday start:
// MON Lower A -> TUE Upper A -> WED Short 1 -> THU Lower B -> FRI Upper B -> SAT Short 2 -> SUN Short 3.
//
// Lifting days: a Bowflex warm-up (one check-off), Pair A (main lift + partner, 3 sets),
// Pairs B and C (2 sets each), a three-lift Finisher (3 rounds), then 10 min on the bike.
// Rest is shown as text only; there's no timer (Chris uses his phone).
//
// Workout IDs (LOWER_A, ...) are new since Dec 2026, so sessions saved under the old day
// codes (FRI, MON, ...) keep their own names and counts in History and Progress.
//
// Exercise IDs: a lift that carries over unchanged keeps its OLD ID even when it moves day or
// group (e.g. 'incline-db-curl-sat' now lives on Friday). Weights, PRs and history are keyed by
// ID, so they carry straight over. The day at the end of an old ID is just where it started.
// New lifts get new IDs ending in their current day. Swapped-out lifts move to
// RETIRED_EXERCISES so past sets keep their names.
//
// Exercise fields:
//   sets, repsMin, repsTarget   rep scheme; repsMin is the floor, repsTarget the top of the range
//   note                        short label shown with the rep scheme ("each leg")
//   cue                         one coaching cue shown on the card
//   increment                   lb added when progression says go up (bar/DB/Bowflex 5; cable and landmine 2.5,
//                               where the cable is plates on a loading pin, not a weight stack)
//   maxWeight                   never suggest more than this (Bowflex: 105 lb of rods per side)
//   equipment                   'bowflex' for Power Rod lifts (see bowflex() below), 'landmine' for
//                               landmine lifts; both need 2 RIR to advance, everything else 1
//   progression                 'standard' | 'strict' | 'none' (see src/utils/progression.js)
//   kneeLoad                    a failed knee check holds back this lift's increase
//   optional                    skippable; doesn't count against finishing the session
//
// Group fields: label, rest (text shown on screen), exercises.

export const PROGRAM_SEQUENCE = ['LOWER_A', 'UPPER_A', 'SHORT_1', 'LOWER_B', 'UPPER_B', 'SHORT_2', 'SHORT_3'];

// Exercise types
export const EXERCISE_TYPE = {
  WEIGHTED: 'weighted',               // logs weight + reps + RIR
  WEIGHTED_NO_RIR: 'weighted_no_rir', // logs weight + reps, no RIR
  WEIGHTED_TIMED: 'weighted_timed',   // logs weight + seconds (holds)
  BODYWEIGHT: 'bodyweight',           // logs done/not done
  TIMED: 'timed',                     // logs duration
  REPS_ONLY: 'reps_only',             // logs reps only (no weight)
};

const W = EXERCISE_TYPE.WEIGHTED;
const R = EXERCISE_TYPE.REPS_ONLY;
const T = EXERCISE_TYPE.TIMED;

// Plain weighted lift with the standard progression rule
const lift = (id, name, sets, repsMin, repsTarget, extra = {}) => ({
  id, name, sets, repsMin, repsTarget, type: W, increment: 5, progression: 'standard', ...extra,
});

// Bowflex Xtreme SE (Power Rods). Each side has a 50, a 30, two 10s and a 5: 105 lb per side,
// and every 5 lb step from 5 to 105 can be hooked. Weight is the rods on ONE side, like
// dumbbells are logged per hand. Rod pounds aren't plate pounds (Bowflex calls its resistance
// figures estimates, and rods lose some resistance with heavy use), so Bowflex lifts get their own IDs and history.
const BOWFLEX_MAX = 105;
const bowflex = (id, name, sets, repsMin, repsTarget, { cue, ...extra } = {}) =>
  lift(id, name, sets, repsMin, repsTarget, {
    equipment: 'bowflex', increment: 5, maxWeight: BOWFLEX_MAX, ...extra,
    cue: `Bowflex; weight is rods per side.${cue ? ` ${cue}` : ''}`,
  });

const repsOnly = (id, name, sets, repsMin, repsTarget, extra = {}) => ({
  id, name, sets, repsMin, repsTarget, type: R, ...extra,
});

const REST = { A: '2–3 min', PAIR: '1.5–2 min', FINISHER: '30 s–1 min', CIRCUIT: 'about 60 s' };
const pair = (letter, exercises) => ({
  id: `ss-${letter.toLowerCase()}`, label: `Pair ${letter}`, rest: letter === 'A' ? REST.A : REST.PAIR, exercises,
});
const finisherGroup = (exercises) => ({ id: 'ss-finisher', label: 'Finisher', rest: REST.FINISHER, exercises });
const hipOpener = (day) => ({
  id: 'ss-hip-opener', label: 'Hip opener',
  exercises: [lift(`fb-hip-opener-${day}`, 'FB Hip Opener', 2, 6, 8, { note: 'each side', cue: 'One dumbbell.' })],
});

const warmUp = (day) => [{ id: `warmup-${day}`, name: 'Bowflex warm-up', note: 'Whatever suits the day' }];
const bikeFinish = (day) => [{ id: `bike-finish-${day}`, name: 'Bike', type: T, note: '10 min easy' }];

export const WORKOUT_PROGRAM = {
  LOWER_A: {
    id: 'LOWER_A',
    day: 'MON',
    name: 'Mon — Lower A (hinge and glutes)',
    subtitle: 'Hinge & glutes',
    weekday: 1,
    type: 'lower',
    focus: 'lower',
    kneeCheck: true,
    warmUp: warmUp('mon'),
    supersets: [
      pair('A', [
        lift('rack-rdl-mon', 'RDL from the rack', 3, 6, 8, { majorLift: true, cue: 'J-hooks at mid-thigh; start at the top. Stand tall at lockout, no leaning back.' }),
        bowflex('bowflex-leg-extension-mon', 'Bowflex leg extension', 3, 12, 15, { note: 'each leg', kneeLoad: true, progression: 'none', cue: 'Single leg. Hold 2 s with the leg straight. All the rods: 105.' }),
      ]),
      pair('B', [
        lift('hip-thrust-fri', 'Hip thrust', 2, 8, 10, { majorLift: true, cue: 'Ribs down at the top; finish with the glutes, not by arching.' }),
        lift('petersen-step-up-mon', 'Petersen step-up', 2, 10, 12, { note: 'each leg', kneeLoad: true, cue: '6-inch step. DB in the opposite hand, other hand on the rack.' }),
      ]),
      pair('C', [
        lift('step-up-fri', 'Step-up, 24" box', 2, 6, 8, { note: 'each leg', kneeLoad: true, cue: 'DB in the hand opposite the working leg. Lower the box first if knees flare.' }),
        lift('side-lying-abduction-fri', 'Side-lying hip abduction', 2, 12, 15, { note: 'each side', cue: 'Leg slightly behind you, toes level or slightly down.' }),
      ]),
      finisherGroup([
        bowflex('bowflex-crunch-mon', 'Bowflex crunch', 3, 10, 12),
        lift('standing-plate-twist-fri', 'Standing plate twist, light', 3, undefined, 8, { note: 'each side', progression: 'none', cue: "Mobility for the tight area above the pelvis; don't add weight." }),
        lift('dead-bug-mon', 'Dead bug', 3, undefined, 8, { note: 'each side', cue: 'Low back stays flat. Kettlebell in each hand; weight is per hand.' }),
      ]),
    ],
    finisher: bikeFinish('mon'),
  },

  UPPER_A: {
    id: 'UPPER_A',
    day: 'TUE',
    name: 'Tue — Upper A (incline heavy)',
    subtitle: 'Incline heavy',
    weekday: 2,
    type: 'upper',
    focus: 'upper',
    warmUp: warmUp('tue'),
    supersets: [
      pair('A', [
        lift('incline-bb-bench-sat', 'Incline barbell bench', 3, 4, 6, { majorLift: true, cue: '2 RIR. Shoulder blades pinned; no grinders.' }),
        repsOnly('pullup-sat', 'Pull-ups', 3, 4, 6),
      ]),
      pair('B', [
        lift('meadows-row-sat', 'Meadows row', 2, 6, 8, { note: 'each arm', equipment: 'landmine', increment: 2.5 }),
        lift('landmine-press-tue', 'Landmine press, standing', 2, 8, 10, { note: 'each arm', equipment: 'landmine', increment: 2.5, cue: 'Up and slightly forward. Stop if the front of the left shoulder pinches.' }),
      ]),
      pair('C', [
        bowflex('bowflex-single-arm-row-tue', 'Bowflex single-arm row', 2, 8, 10, { note: 'each arm', cue: 'Cross-body from the mid-height pulley; count the rods on the cable you pull.' }),
        lift('face-pull-tue', 'Face pull', 2, 12, 15, { increment: 2.5, cue: 'Rope, high pulley. Pull toward the forehead, thumbs turning back.' }),
      ]),
      finisherGroup([
        lift('oh-cable-tricep-ext-thu', 'Overhead cable triceps extension', 3, 10, 12, { increment: 2.5, cue: 'Rope, facing away from the high pulley. Ribs down, no arching.' }),
        bowflex('bowflex-cable-curl-tue', 'Bowflex cable curl', 3, 10, 12),
        lift('db-lateral-raise-tue', 'DB lateral raise', 3, 12, 15, { cue: 'Light; stop at shoulder height.' }),
      ]),
    ],
    finisher: bikeFinish('tue'),
  },

  SHORT_1: {
    id: 'SHORT_1',
    day: 'WED',
    name: 'Wed — Short 1 (bag, shoulders, core)',
    subtitle: 'Bag, shoulders, core',
    weekday: 3,
    type: 'short',
    focus: 'short',
    warmUp: warmUp('wed'),
    circuits: [
      {
        id: 'circuit-wed',
        label: 'Circuit',
        rounds: 3,
        rest: REST.CIRCUIT,
        exercises: [
          { id: 'face-pull-wed', name: 'Face pull', perRound: '15 reps' },
          { id: 'db-lateral-raise-wed', name: 'DB lateral raise', perRound: '15 reps' },
          { id: 'dead-bug-wed', name: 'Dead bug', perRound: '8 each side' },
          { id: 'suitcase-hold-wed', name: 'Suitcase hold, heavy DB', perRound: '30 s each side' },
        ],
      },
    ],
    supersets: [hipOpener('wed')],
    finisher: [
      { id: 'heavy-bag-wed', name: 'Heavy bag', type: T, note: '15–20 min · 3-min rounds, 1 min off' },
    ],
  },

  LOWER_B: {
    id: 'LOWER_B',
    day: 'THU',
    name: 'Thu — Lower B (knees and single leg)',
    subtitle: 'Knees & single leg',
    weekday: 4,
    type: 'lower',
    focus: 'lower',
    kneeCheck: true,
    warmUp: warmUp('thu'),
    supersets: [
      pair('A', [
        lift('pin-squat-high-thu', 'Pin squat, pins one hole higher', 3, 6, 8, { kneeLoad: true, majorLift: true, cue: 'Lighter than before. Keep it while pain stays ≤5/10 and is gone by morning.' }),
        { id: 'suitcase-hold-thu', name: 'Suitcase hold', sets: 3, secondsTarget: 30, note: 'each side', type: EXERCISE_TYPE.WEIGHTED_TIMED, increment: 5, progression: 'none', cue: "Heavy DB. Stand tall; don't lean." },
      ]),
      pair('B', [
        lift('sl-rdl-sun', 'Single-leg RDL', 2, 8, 10, { note: 'each leg', cue: 'DB or landmine. Keep the back hip from opening up.' }),
        lift('somersault-squat-thu', 'Somersault squat', 2, 12, 15, { kneeLoad: true, cue: 'Heels raised. Hold the weight close to your hips. Straighten the knees and keep the hips back.' }),
      ]),
      pair('C', [
        lift('petersen-step-up-thu', 'Petersen step-up', 2, 10, 12, { note: 'each leg', kneeLoad: true, cue: '6-inch step. DB in the opposite hand, other hand on the rack.' }),
        lift('db-side-bend-sun', 'DB side bend, light', 2, undefined, 8, { note: 'each side', progression: 'strict', cue: 'Mobility. Goes up only when every set has 3+ reps in reserve.' }),
      ]),
      finisherGroup([
        repsOnly('copenhagen-plank-short-thu', 'Copenhagen plank, knee on bench', 3, 12, 15, { note: 'each side', cue: 'Short lever: knee, not ankle, on the bench.' }),
        repsOnly('banded-lateral-walk-thu', 'Banded lateral walk', 3, undefined, 12, { note: 'steps each way', cue: 'Band around the knees; knees stay out over the toes.' }),
        lift('db-shrug-thu', 'DB shrug', 3, 10, 12, { cue: 'Both hands at once; weight is per hand.' }),
      ]),
    ],
    finisher: bikeFinish('thu'),
  },

  UPPER_B: {
    id: 'UPPER_B',
    day: 'FRI',
    name: 'Fri — Upper B (flat bench and volume)',
    subtitle: 'Flat bench & volume',
    weekday: 5,
    type: 'upper',
    focus: 'upper',
    warmUp: warmUp('fri'),
    supersets: [
      pair('A', [
        lift('flat-bench-wed', 'Flat bench', 3, 6, 8, { majorLift: true, cue: '2–3 RIR. Barbell or DBs; turned-in DB grip if the shoulder prefers.' }),
        lift('lat-prayer-pulldown-mon', 'Lat prayer pulldown', 3, 10, 12, { increment: 2.5 }),
      ]),
      pair('B', [
        lift('incline-db-bench-mon', 'Incline DB bench', 2, 8, 10),
        lift('cs-db-row-mon', 'Chest-supported DB row', 2, 6, 8, { cue: 'Chest on the incline bench, a DB in each hand; weight is per hand.' }),
      ]),
      pair('C', [
        lift('incline-db-curl-sat', 'Incline DB curl', 2, 8, 10),
        lift('face-pull-fri', 'Face pull', 2, 12, 15, { increment: 2.5, cue: 'Rope, high pulley. Pull toward the forehead, thumbs turning back.' }),
      ]),
      finisherGroup([
        lift('cable-pushdown-tue', 'Cable pushdown', 3, 10, 12, { increment: 2.5 }),
        lift('hammer-curl-tue', 'Hammer curl', 3, 10, 12),
        bowflex('bowflex-chest-fly-fri', 'Bowflex chest fly', 3, 12, 15, { cue: 'Stop if the front of the left shoulder pinches.' }),
      ]),
    ],
    finisher: bikeFinish('fri'),
  },

  SHORT_2: {
    id: 'SHORT_2',
    day: 'SAT',
    name: 'Sat — Short 2 (knees, hips, yoga)',
    subtitle: 'Knees, hips, yoga',
    weekday: 6,
    type: 'short',
    focus: 'short',
    warmUp: warmUp('sat'),
    circuits: [
      {
        id: 'circuit-sat',
        label: 'Circuit',
        rounds: 2,
        rest: REST.CIRCUIT,
        exercises: [
          { id: 'banded-lateral-walk-sat', name: 'Banded lateral walk', perRound: '12 steps each way' },
          { id: 'side-lying-abduction-sat', name: 'Side-lying hip abduction', perRound: '15 each side' },
          { id: 'petersen-step-up-sat', name: 'Petersen step-up, light', perRound: '15 each leg' },
          { id: 'sl-glute-bridge-sat', name: 'Single-leg glute bridge', perRound: '10 each side' },
        ],
      },
    ],
    supersets: [
      {
        id: 'optional',
        label: 'Optional',
        exercises: [
          lift('jefferson-curl-sun', 'Jefferson curl', 2, 6, 8, { optional: true, progression: 'strict', cue: 'Very light and slow. Keep it only while it keeps feeling good.' }),
        ],
      },
      hipOpener('sat'),
    ],
    finisher: [
      { id: 'yoga-sat', name: 'Yoga', type: T, note: '15–20 min · forward bends and twists; skip deep backbends' },
    ],
  },

  SHORT_3: {
    id: 'SHORT_3',
    day: 'SUN',
    name: 'Sun — Short 3 (easy)',
    subtitle: 'Easy',
    weekday: 0,
    type: 'short',
    focus: 'short',
    supersets: [hipOpener('sun')],
    pickOneFinisher: true,
    finisher: [
      { id: 'yoga-sun', name: 'Yoga video', type: T, note: '20–30 min' },
      { id: 'bike-sun', name: 'Easy bike', type: T, note: '20–30 min' },
      { id: 'walk-sun', name: 'Walk', type: T, note: '20–30 min' },
    ],
  },
};

// Workout for a given date: the one whose `weekday` matches.
export function workoutIdForDate(date) {
  return PROGRAM_SEQUENCE.find(id => WORKOUT_PROGRAM[id].weekday === date.getDay());
}

// Exercises that have been swapped out of the program. Their IDs stay in saved
// workouts, so this maps each one to its old name; History, Progress and 1RM use
// it to label past sets. Display only: saved workouts are never changed.
// When you swap an exercise out, move its { id, name } here.
export const RETIRED_EXERCISES = {
  // U1
  'db-inc-fly-heavy': 'DB Incline Chest Fly',
  'inc-curl-heavy': 'Incline Dumbbell Curl',
  // L1
  'rdl-heavy': 'Romanian Deadlift',
  'bss-heavy': 'Bulgarian Split Squat',
  'nordic-heavy': 'Nordic Hamstring',
  'leg-raise-heavy': 'Lying Leg Raise',
  'single-leg-squat-heavy': 'Single Leg Squat',
  'pistol-squat-heavy': 'Pistol Squat',
  'spanish-squat-heavy': 'Spanish Squat',
  // U2
  'lat-pulldown-light': 'Lat Pulldown',
  'inc-db-press-light': 'Incline Dumbbell Press',
  'cs-db-row-light': 'Chest Supported Dumbbell Row',
  // L2
  'step-down-rev-lunge-medium': 'Step Down Reverse Lunge 8-inch',
  'sl-rdl-medium': 'Single Leg Romanian Deadlift',
  'kb-hip-abduction-medium': 'Kettlebell Hip Abduction',
  'core-twist-l2-medium': 'Core Twist',
  'db-seated-knee-ext-light': 'DB Seated Knee Ext',
  // U3
  'ohp-medium': 'Overhead Press',
  // L3
  'sldl-medium': 'Stiff Leg Deadlift',
  'goblet-squat-medium': 'Heels-Elevated Goblet Squat',
  'rev-lunge-medium': 'Reverse Dumbbell Lunge from 8-inch Step',
  'spanish-squat-l3-medium': 'Spanish Squat',
  'core-twist-l3-medium': 'Core Twist',
  'cable-crunch-medium': 'Cable Crunch',
  // Upper 1 — Heavy (6-day program, retired Oct 2026)
  'inc-bench-heavy': 'Incline Bench Press',
  'pullup-heavy': 'Pull-Up',
  'inc-db-press-heavy': 'Incline DB Press',
  'cs-db-row-heavy': 'Chest-Supported DB Row',
  'bb-row-heavy': 'Barbell Row',
  'landmine-press-heavy': 'One-Arm Landmine Press',
  // Lower 1 — Heavy (6-day program, retired Oct 2026)
  'pin-squat-heavy': 'Pin Squat 0–60°',
  'core-twist-heavy': 'Core Twist',
  'sl-rdl-heavy': 'Single Leg RDL',
  'weighted-situp-heavy': 'Weighted Sit-Up',
  'elevated-foot-lunge-heavy': 'Elevated Foot Lunge',
  'lying-kb-abduction-heavy': 'Lying KB Abduction',
  // Upper 2 — Light (6-day program, retired Oct 2026)
  'inc-bench-light': 'Incline Bench Press',
  'pullup-light': 'Pull-Up',
  'db-inc-fly-light': 'DB Incline Chest Fly',
  'lat-prayer-light': 'Lat Prayer',
  'bb-tric-ext-light': 'Barbell Standing Triceps Extension',
  'inc-curl-light': 'Incline Dumbbell Curl',
  // Lower 2 — Light (6-day program, retired Oct 2026)
  'hip-thrust-medium': 'Hip Thrust',
  'good-morning-medium': 'Good Morning',
  'step-up-light': 'Step Up',
  'cable-crunch-light': 'Cable Crunch',
  'elevated-foot-lunge-light': 'Elevated Foot Lunge',
  'banded-side-walk-light': 'Banded Side Walk',
  // Upper 3 — Medium (6-day program, retired Oct 2026)
  'bench-medium': 'Bench Press',
  'pullup-medium': 'Pull-Up',
  'inc-db-press-medium': 'Incline Dumbbell Press',
  'meadows-row-medium': 'Meadows Row',
  'dips-medium': 'Dips',
  'inc-curl-medium': 'Incline Dumbbell Curl',
  // Lower 3 — Medium (6-day program, retired Oct 2026)
  'rdl-medium': 'Romanian Deadlift',
  'db-farmers-carry-medium': 'DB Farmers Carry',
  'split-squat-medium': 'Split Squat',
  'pendulum-walk-medium': 'Pendulum Walk',
  'copenhagen-plank-medium': 'Copenhagen Plank',
  'jefferson-curl-medium': 'Jefferson Curl',
  // Weekly plan (swapped out Oct 2026)
  'weighted-cable-crunch-fri': 'Weighted Cable Crunch',
  'sl-glute-bridge-sun': 'Single-Leg Glute Bridge',
  'sl-glute-bridge-tue': 'Single-Leg Glute Bridge',
  'plate-twist-sun': 'Plate Twist',
  'side-lying-abduction-sun': 'Side-Lying Abduction',
  'side-lying-abduction-thu': 'Side-Lying Abduction',
  'split-squat-fri': 'Split Squat',
  // Oct–Dec 2026 weekly plan (replaced by the Dec 2026 plan)
  'rdl-fri': 'RDL',
  'lying-leg-raise-fri': 'Lying Leg Raises',
  'assisted-dips-sat': 'Assisted Dips',
  'incline-db-flye-sat': 'Incline DB Flye',
  'half-squat-pins-sun': 'Half Squat to Pins',
  'step-up-sun': 'Step-Ups',
  'copenhagen-plank-sun': 'Copenhagen Plank',
  'bb-row-mon': 'Barbell Row',
  'bb-curl-mon': 'Barbell Curl',
  'bb-oh-tricep-ext-mon': 'Barbell Overhead Triceps Extension',
  'jefferson-curl-tue': 'Jefferson Curl',
  't-bar-row-wed': 'T-Bar Row',
  'incline-db-curl-thu': 'Incline DB Curl',
  'copenhagen-plank-thu': 'Copenhagen Plank',
  'fri-bag': 'Heavy Bag',
  'fri-work-ride': 'Work Ride (Bike)',
  'sat-bike': 'Bike',
  'sun-bike': 'Bike',
  'mon-bag': 'Heavy Bag',
  'mon-work-ride': 'Work Ride (Bike)',
  'tue-cardio': 'Bag or Bike',
  'wed-cardio': 'Bag or Bike',
  'thu-cardio': 'Bag or Bike',
  // Dec 2026 plan, swapped out for the Bowflex week (Dec 20, 2026). The T-bar row went because the
  // landmine doesn't fit the bench; 'cs-db-row-mon' came back from the Oct–Dec 2026 plan instead.
  'banded-leg-extension-thu': 'Banded Leg Extension',
  'cs-t-bar-row-fri': 'Chest-Supported T-Bar Row',
  'ez-bar-curl-fri': 'EZ-Bar Curl',
  'decline-reverse-crunch-mon': 'Decline Reverse Crunch',
};
