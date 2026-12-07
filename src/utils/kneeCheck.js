/**
 * Knee check, from the plan's pain rule:
 *   pain during a session at or under about 5/10 is acceptable if it's gone by the
 *   next morning and isn't building week to week. If it fails, change that exercise
 *   first: raise the pins, lower the box or drop the load.
 *
 * Lower days (kneeCheck: true in the program) ask for one 0–10 rating at the end of the
 * session (session.kneePain); the next day the app asks again (session.kneeMorning.value).
 *
 * "Building" is read as rising three sessions of the same workout in a row (e.g. 2 → 3 → 4).
 * One rise after a flat week is treated as noise. This is a judgment call, not a sourced rule.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (earlier, later) => Math.round((startOfDay(later) - startOfDay(earlier)) / DAY_MS);
const hasRating = (s) => typeof s?.kneePain === 'number';
const byStart = (a, b) => new Date(a.startTime) - new Date(b.startTime);

/**
 * session — the session to judge
 * prior   — earlier sessions of the same workout, oldest first (used for "building")
 * Returns { failed, pendingMorning, reasons: string[] }
 */
export function kneeCheckResult(session, prior = []) {
  const result = { failed: false, pendingMorning: false, reasons: [] };
  if (!hasRating(session)) return result;

  const during = session.kneePain;
  const morning = session.kneeMorning?.value;

  if (during > 5) result.reasons.push(`${during}/10 during the session`);
  if (typeof morning === 'number' && morning > 0) result.reasons.push(`still ${morning}/10 the next morning`);

  const lastTwo = prior.filter(hasRating).slice(-2).map(s => s.kneePain);
  if (lastTwo.length === 2 && lastTwo[0] < lastTwo[1] && lastTwo[1] < during) {
    result.reasons.push(`building: ${lastTwo[0]} → ${lastTwo[1]} → ${during} over the last three`);
  }

  result.failed = result.reasons.length > 0;
  result.pendingMorning = typeof morning !== 'number';
  return result;
}

/**
 * The session to ask "how are your knees this morning?" about, or null:
 * the most recent rated session from 1–2 calendar days ago that hasn't been answered.
 */
export function morningCheckDue(sessions, now = new Date()) {
  const candidates = sessions
    .filter(s => hasRating(s) && !s.kneeMorning)
    .filter(s => {
      const diff = daysBetween(new Date(s.startTime), now);
      return diff >= 1 && diff <= 2;
    })
    .sort(byStart);
  return candidates.at(-1) || null;
}

/**
 * Warning for the next time this workout comes up: present only when the most recent
 * rated session of this workout failed the knee check.
 * Returns { sessionId, date, reasons } or null.
 */
export function kneeWarningFor(sessions, workoutId) {
  const same = sessions.filter(s => s.workoutId === workoutId && hasRating(s)).sort(byStart);
  const last = same.at(-1);
  if (!last) return null;
  const { failed, reasons } = kneeCheckResult(last, same.slice(0, -1));
  return failed ? { sessionId: last.id, date: last.startTime, reasons } : null;
}

/** IDs of a workout's knee-loading lifts: their pending increases are cancelled after a bad morning. */
export function kneeLiftsToHoldBack(workout) {
  return (workout?.supersets || []).flatMap(ss => ss.exercises).filter(e => e.kneeLoad).map(e => e.id);
}
