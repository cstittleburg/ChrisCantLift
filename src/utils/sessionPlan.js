/**
 * Pure helpers for running a session: easy-week adjustments, progress, what a
 * finished session counts as, rounds of a group, and easy-week timing.
 */

const required = (exercises) => exercises.filter(e => !e.optional);
const pairExercises = (workout) => workout.supersets.flatMap(ss => ss.exercises);
const loggedCount = (session, ex) => (session.sets?.[ex.id] || []).length;

/**
 * Easy week: "1–2 sets per exercise", so every exercise loses one set (minimum 1)
 * and circuits lose one round. Returns a copy; the program is never changed.
 */
export function applyEasyWeek(workout) {
  return {
    ...workout,
    supersets: workout.supersets.map(ss => ({
      ...ss,
      exercises: ss.exercises.map(e => ({ ...e, sets: Math.max(1, (e.sets || 1) - 1) })),
    })),
    circuits: (workout.circuits || []).map(c => ({ ...c, rounds: Math.max(1, c.rounds - 1) })),
  };
}

/**
 * Progress for the header bar: { done, total, unit }. Counts the sets of required lifts and
 * the rounds of circuits (Wednesday and Saturday have both). Optional exercises don't count.
 */
export function sessionProgress(workout, session) {
  let sets = 0, setsTotal = 0, rounds = 0, roundsTotal = 0;
  required(pairExercises(workout)).forEach(ex => {
    setsTotal += ex.sets || 0;
    sets += Math.min(loggedCount(session, ex), ex.sets || 0);
  });
  (workout.circuits || []).forEach(c => {
    roundsTotal += c.rounds;
    rounds += Math.min(session.circuitRounds?.[c.id] || 0, c.rounds);
  });
  const unit = setsTotal && roundsTotal ? 'sets & rounds' : setsTotal ? 'sets' : 'rounds';
  return { done: sets + rounds, total: setsTotal + roundsTotal, unit };
}

/**
 * What a finished session counts as:
 *   'full'    — every required lift, every circuit round and (Sunday) one activity are done
 *   'minimum' — lifting days only: Pair A is done (the bad-day minimum; counts as done)
 *   'partial' — less than that
 */
export function finishKind(workout, session) {
  const lifts = required(pairExercises(workout));
  const circuits = workout.circuits || [];
  const complete = (exs) => exs.every(ex => loggedCount(session, ex) >= ex.sets);
  if (lifts.length === 0 && circuits.length === 0 && !workout.pickOneFinisher) return 'partial';

  const roundsDone = circuits.every(c => (session.circuitRounds?.[c.id] || 0) >= c.rounds);
  const activityDone = !workout.pickOneFinisher || Object.values(session.finisherDone || {}).some(Boolean);
  if (complete(lifts) && roundsDone && activityDone) return 'full';

  if (workout.type !== 'short') {
    const pairA = required(workout.supersets[0]?.exercises || []);
    if (pairA.length > 0 && complete(pairA)) return 'minimum';
  }
  return 'partial';
}

/** Rounds of a group finished so far: the lowest set count among its required exercises. */
export function roundsCompleted(exercises, session) {
  const req = required(exercises);
  if (req.length === 0) return Math.min(...exercises.map(ex => loggedCount(session, ex)));
  return Math.min(...req.map(ex => Math.min(loggedCount(session, ex), ex.sets)));
}

// ── Easy week ────────────────────────────────────────────────────────────────
// State: { startDate: 'YYYY-MM-DD', endedDate?: 'YYYY-MM-DD' }. Lasts 7 days unless ended early.

const DAY_MS = 24 * 60 * 60 * 1000;
const parseDate = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
const toKey = (d) => d.toLocaleDateString('en-CA');
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Last day of the easy week (start + 6 days), as 'YYYY-MM-DD'. */
export function easyWeekEndDate(state) {
  const start = parseDate(state.startDate);
  return toKey(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6));
}

export function easyWeekActive(state, now = new Date()) {
  if (!state?.startDate) return false;
  const today = toKey(now);
  if (state.endedDate && today >= state.endedDate) return false;
  return today >= state.startDate && today <= easyWeekEndDate(state);
}

/**
 * Whole weeks since the last easy week ended. With no easy week yet, counts from the
 * first session on the current program (workout IDs that aren't the old day codes).
 */
export function weeksSinceEasyWeek(state, sessions, now = new Date()) {
  let anchor = null;
  if (state?.startDate) {
    anchor = parseDate(state.endedDate || easyWeekEndDate(state));
  } else {
    const OLD = new Set(['FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU']);
    const first = sessions
      .filter(s => !OLD.has(s.workoutId))
      .map(s => new Date(s.startTime))
      .sort((a, b) => a - b)[0];
    if (!first) return 0;
    anchor = startOfDay(first);
  }
  const days = Math.round((startOfDay(now) - anchor) / DAY_MS);
  return Math.max(0, Math.floor(days / 7));
}
