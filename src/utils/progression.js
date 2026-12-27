// Standard rule: these need 2 reps in reserve on average; every other lift needs 1.
const NEEDS_2_RIR = ['bowflex', 'landmine'];

/**
 * Progression: when to suggest a heavier weight, and how much heavier.
 *
 * Each program exercise has a `progression` mode (src/data/workoutProgram.js):
 *   'standard' (default) — all sets logged, total reps >= sets × top of the range,
 *                          and average RIR >= 1 (Bowflex and landmine lifts: >= 2)
 *   'strict'             — every set reaches the top of the range AND every set has RIR >= 3
 *                          (side bend, Jefferson curl: lifts that should stay easy)
 *   'none'               — never suggests an increase (plate twist)
 *
 * Only weighted lifts that log reps can advance. Reps-only and timed exercises
 * (pull-ups, Copenhagen plank, suitcase hold) never do, and nothing advances in an easy week.
 *
 * Returns: 'advance' | null
 */
export function checkProgression(exercise, setsLogged, { easyWeek = false } = {}) {
  if (easyWeek) return null;
  if (!setsLogged || setsLogged.length === 0) return null;

  const mode = exercise.progression || 'standard';
  if (mode === 'none') return null;
  if (exercise.type && exercise.type !== 'weighted' && exercise.type !== 'weighted_no_rir') return null;

  // Only suggest progression when a weight was used
  const hasWeight = setsLogged.some(s => s.weight && s.weight > 0);
  if (!hasWeight) return null;

  // Must have completed all prescribed sets
  if (setsLogged.length < exercise.sets) return null;

  if (mode === 'strict') {
    const everySetAtTop = setsLogged.every(s => (s.reps || 0) >= exercise.repsTarget);
    const everySetEasy = setsLogged.every(s => s.rir !== undefined && s.rir !== null && s.rir >= 3);
    return everySetAtTop && everySetEasy ? 'advance' : null;
  }

  const totalReps = setsLogged.reduce((sum, s) => sum + (s.reps || 0), 0);

  const setsWithRIR = setsLogged.filter(s => s.rir !== undefined && s.rir !== null);
  const avgRIR = setsWithRIR.length > 0
    ? setsWithRIR.reduce((sum, s) => sum + s.rir, 0) / setsWithRIR.length
    : 0;

  // Must have had sufficient RIR — if it was a grind, don't advance yet
  // (skipped when the exercise doesn't track RIR at all)
  const minRIR = NEEDS_2_RIR.includes(exercise.equipment) ? 2 : 1;
  if (setsWithRIR.length > 0 && avgRIR < minRIR) return null;

  const target = exercise.sets * exercise.repsTarget;
  return totalReps >= target ? 'advance' : null;
}

/**
 * The weight to suggest after an 'advance': last weight plus the exercise's increment (default 5 lb),
 * never above its maxWeight (Bowflex: the 105 lb of rods on one side).
 */
export function nextWeight(exercise, lastWeight) {
  const next = lastWeight + (exercise.increment ?? 5);
  return exercise.maxWeight ? Math.min(next, exercise.maxWeight) : next;
}

/**
 * Easy-week weight: about 20% lighter, rounded to the nearest increment,
 * and never below one increment. Returns null when there's no weight to start from.
 */
export function easyWeekWeight(weight, increment = 5) {
  if (!weight) return null;
  const rounded = Math.round((weight * 0.8) / increment) * increment;
  return Math.max(increment, rounded);
}

/**
 * After a session is finished: which lifts should pre-fill a heavier weight next time.
 *   workout  — the program workout the session followed
 *   session  — the saved session ({ sets, easyWeek, kneePain })
 *   weights  — last stored weight per exercise ID
 * A knee rating above 5/10 holds back the lifts flagged kneeLoad (pain overrides the plan).
 * Returns { [exerciseId]: suggestedWeight }.
 */
export function computeAdvances(workout, session, weights) {
  const advances = {};
  if (!workout) return advances;
  const kneeFailed = typeof session.kneePain === 'number' && session.kneePain > 5;

  workout.supersets.flatMap(ss => ss.exercises).forEach(exercise => {
    if (kneeFailed && exercise.kneeLoad) return;
    const setsLogged = session.sets?.[exercise.id] || [];
    if (checkProgression(exercise, setsLogged, { easyWeek: !!session.easyWeek }) !== 'advance') return;
    const last = weights[exercise.id];
    if (!last) return;
    const next = nextWeight(exercise, last);
    if (next > last) advances[exercise.id] = next; // already at the maximum: nothing to suggest
  });
  return advances;
}
