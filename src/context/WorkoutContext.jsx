import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { WORKOUT_PROGRAM, workoutIdForDate } from '../data/workoutProgram';
import {
  getWorkoutChoice,
  setWorkoutChoice,
  saveWorkoutSession,
  getWorkoutSessions,
  getExerciseWeights,
  setExerciseWeight,
  getItem,
  setItem,
  getPendingAdvances,
  setPendingAdvance,
  clearPendingAdvance,
  getEasyWeek,
  setEasyWeek,
} from '../utils/storage';
import { computeAdvances } from '../utils/progression';
import { kneeLiftsToHoldBack } from '../utils/kneeCheck';
import { easyWeekActive, finishKind, applyEasyWeek } from '../utils/sessionPlan';

const ACTIVE_SESSION_KEY = 'fitness_active_session';

const WorkoutContext = createContext(null);

// Local calendar date as 'YYYY-MM-DD'
const dateKey = (d) => d.toLocaleDateString('en-CA');

export function WorkoutProvider({ children }) {
  const [choice, setChoiceState] = useState(() => getWorkoutChoice());
  const [easyWeek, setEasyWeekState] = useState(() => getEasyWeek());
  // Rest timer: when the current rest ends (ms since epoch), or null
  const [restEndsAt, setRestEndsAt] = useState(null);

  // Rehydrate active session from localStorage on load — survives page reloads & mobile unloads.
  // A session started under a workout that's since left the program moves to today's
  // workout; its logged sets are kept and save with it.
  const [activeSession, setActiveSessionState] = useState(() => {
    const saved = getItem(ACTIVE_SESSION_KEY) || null;
    if (saved && !WORKOUT_PROGRAM[saved.workoutId]) {
      const workoutId = workoutIdForDate(new Date());
      return { ...saved, workoutId, workoutName: WORKOUT_PROGRAM[workoutId].name, switchedFrom: saved.workoutId };
    }
    return saved;
  });
  const [sessions, setSessions] = useState(() => getWorkoutSessions());

  // The latest session, readable from callbacks without re-creating them
  const sessionRef = useRef(activeSession);

  // Mirror every activeSession change to localStorage immediately
  const setActiveSession = useCallback((updater) => {
    setActiveSessionState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (next === null) {
        localStorage.removeItem(ACTIVE_SESSION_KEY);
      } else {
        setItem(ACTIVE_SESSION_KEY, next);
      }
      sessionRef.current = next;
      return next;
    });
  }, []);

  // "Up next" is the workout for today's weekday — or tomorrow's once a session has
  // been saved today — unless a different one was picked by hand for that date.
  const now = new Date();
  const doneToday = sessions.some(s => dateKey(new Date(s.startTime)) === dateKey(now));
  const dayOffset = doneToday ? 1 : 0;
  const dayAt = (i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset + i);
  const nextDateKey = dateKey(dayAt(0));
  const nextWorkoutId = choice?.date === nextDateKey && WORKOUT_PROGRAM[choice.workoutId]
    ? choice.workoutId
    : workoutIdForDate(dayAt(0));
  const nextWorkout = WORKOUT_PROGRAM[nextWorkoutId];
  const nextWorkoutDay = doneToday ? 'Tomorrow' : 'Today';
  const upcomingWorkouts = [1, 2].map(i => WORKOUT_PROGRAM[workoutIdForDate(dayAt(i))]);
  const isEasyWeek = easyWeekActive(easyWeek, now);

  const startWorkout = useCallback(() => {
    const session = {
      id: `session_${Date.now()}`,
      workoutId: nextWorkoutId,
      workoutName: nextWorkout.name,
      startTime: new Date().toISOString(),
      endTime: null,
      status: 'active', // active | completed | incomplete
      sets: {}, // exerciseId -> array of set objects
      warmUpDone: {},
      finisherDone: {},
      accessoryDone: {},
      circuitRounds: {}, // circuitId -> rounds done
      skipReasons: {},
      lowerBackPainFlag: false,
      notes: '',
      ...(isEasyWeek && { easyWeek: true }),
    };
    setActiveSession(session);
    return session;
  }, [nextWorkoutId, nextWorkout, isEasyWeek]);

  const logSet = useCallback((exerciseId, setData) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      const sets = { ...prev.sets };
      sets[exerciseId] = [...(sets[exerciseId] || []), setData];
      return { ...prev, sets };
    });
    // Persist last used weight and clear any pending advance (it's been acted on).
    // Easy-week weights are deliberately lighter, so they don't replace the normal weight.
    if (setData.weight && !sessionRef.current?.easyWeek) {
      setExerciseWeight(exerciseId, setData.weight);
      clearPendingAdvance(exerciseId);
    }
  }, []);

  const updateSet = useCallback((exerciseId, setIndex, setData) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      const sets = { ...prev.sets };
      const exSets = [...(sets[exerciseId] || [])];
      exSets[setIndex] = setData;
      sets[exerciseId] = exSets;
      return { ...prev, sets };
    });
  }, []);

  const logWarmUp = useCallback((exerciseId, data) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      return { ...prev, warmUpDone: { ...prev.warmUpDone, [exerciseId]: data } };
    });
  }, []);

  // data null removes the entry (a cleared minutes box)
  const logFinisher = useCallback((exerciseId, data) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      const finisherDone = { ...prev.finisherDone };
      if (data) finisherDone[exerciseId] = data;
      else delete finisherDone[exerciseId];
      return { ...prev, finisherDone };
    });
  }, []);

  const logAccessory = useCallback((exerciseId, data) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      return { ...prev, accessoryDone: { ...prev.accessoryDone, [exerciseId]: data } };
    });
  }, []);

  // Circuit rounds are checked off as a whole: +1 for "Round n done", -1 to undo
  const logCircuitRound = useCallback((circuitId, delta = 1) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      const current = prev.circuitRounds?.[circuitId] || 0;
      return { ...prev, circuitRounds: { ...prev.circuitRounds, [circuitId]: Math.max(0, current + delta) } };
    });
  }, []);

  /**
   * Save the session as completed.
   *   kneePain — 0–10 rating on knee-check days (holds back knee lifts if above 5)
   * Records what it counts as (full / minimum / partial) and stores the next
   * suggested weight for every lift that met its progression rule.
   */
  const completeWorkout = useCallback(({ kneePain } = {}) => {
    setRestEndsAt(null);
    setActiveSession(prev => {
      if (!prev) return prev;
      const program = WORKOUT_PROGRAM[prev.workoutId];
      const workout = program && prev.easyWeek ? applyEasyWeek(program) : program;
      const completed = {
        ...prev,
        status: 'completed',
        endTime: new Date().toISOString(),
        ...(workout && { finish: finishKind(workout, prev) }),
        ...(typeof kneePain === 'number' && { kneePain }),
      };
      saveWorkoutSession(completed);
      setSessions(getWorkoutSessions());

      const advances = computeAdvances(workout, completed, getExerciseWeights());
      Object.entries(advances).forEach(([id, weight]) => setPendingAdvance(id, weight));

      return null;
    });
  }, []);

  const endWorkoutEarly = useCallback((skipData) => {
    setRestEndsAt(null);
    setActiveSession(prev => {
      if (!prev) return prev;
      const incomplete = {
        ...prev,
        status: 'incomplete',
        endTime: new Date().toISOString(),
        skipData,
      };
      saveWorkoutSession(incomplete);
      setSessions(getWorkoutSessions());
      return null;
    });
  }, []);

  /**
   * Next-morning knee answer for a saved session. Any pain left in the morning
   * cancels pending increases on that workout's knee-loading lifts.
   */
  const saveKneeMorning = useCallback((sessionId, value) => {
    const all = getWorkoutSessions();
    const s = all.find(x => x.id === sessionId);
    if (!s) return;
    saveWorkoutSession({ ...s, kneeMorning: { value, date: new Date().toISOString() } });
    if (value > 0) {
      kneeLiftsToHoldBack(WORKOUT_PROGRAM[s.workoutId]).forEach(id => clearPendingAdvance(id));
    }
    setSessions(getWorkoutSessions());
  }, []);

  /**
   * Returns the pre-fill weight for an exercise.
   * Priority: pending advance (next increase) > last logged weight > null
   */
  const getLastWeight = useCallback((exerciseId) => {
    const advances = getPendingAdvances();
    if (advances[exerciseId] !== undefined) return advances[exerciseId];
    const weights = getExerciseWeights();
    return weights[exerciseId] || null;
  }, []);

  // Change which workout is "up next" before starting (does not affect active session).
  // Applies to that one date only; the next day goes back to its weekday's workout.
  const selectNextWorkout = useCallback((workoutId) => {
    if (!WORKOUT_PROGRAM[workoutId]) return;
    const c = { date: nextDateKey, workoutId };
    setWorkoutChoice(c);
    setChoiceState(c);
  }, [nextDateKey]);

  // Switch workout type mid-session — keeps ALL logged sets intact, just changes
  // which exercises are displayed. Both old and new sets save together at end.
  const switchSessionWorkout = useCallback((workoutId) => {
    const workout = WORKOUT_PROGRAM[workoutId];
    if (!workout) return;
    setActiveSession(prev => {
      if (!prev) return prev;
      return { ...prev, workoutId, workoutName: workout.name, switchedFrom: prev.workoutId };
    });
  }, []);

  // Easy week: 7 days from today, or ended early
  const startEasyWeek = useCallback(() => {
    const state = { startDate: dateKey(new Date()) };
    setEasyWeek(state);
    setEasyWeekState(state);
  }, []);

  const endEasyWeek = useCallback(() => {
    setEasyWeekState(prev => {
      if (!prev) return prev;
      const state = { ...prev, endedDate: dateKey(new Date()) };
      setEasyWeek(state);
      return state;
    });
  }, []);

  const startRest = useCallback((seconds) => setRestEndsAt(Date.now() + seconds * 1000), []);
  const adjustRest = useCallback((seconds) => setRestEndsAt(t => (t ? t + seconds * 1000 : t)), []);
  const cancelRest = useCallback(() => setRestEndsAt(null), []);

  return (
    <WorkoutContext.Provider value={{
      nextWorkout,
      nextWorkoutId,
      nextWorkoutDay,
      upcomingWorkouts,
      activeSession,
      sessions,
      startWorkout,
      logSet,
      updateSet,
      logWarmUp,
      logFinisher,
      logAccessory,
      logCircuitRound,
      completeWorkout,
      endWorkoutEarly,
      saveKneeMorning,
      getLastWeight,
      selectNextWorkout,
      switchSessionWorkout,
      easyWeek,
      isEasyWeek,
      startEasyWeek,
      endEasyWeek,
      restEndsAt,
      startRest,
      adjustRest,
      cancelRest,
    }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error('useWorkout must be used within WorkoutProvider');
  return ctx;
}
