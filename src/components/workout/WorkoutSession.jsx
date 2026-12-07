import { useState, useEffect } from 'react';
import { useWorkout } from '../../context/WorkoutContext';
import WarmUpSection from './WarmUpSection';
import SupersetGroup from './SupersetGroup';
import AccessorySection from './AccessorySection';
import FinisherSection from './FinisherSection';
import CircuitSection from './CircuitSection';
import RestTimer from './RestTimer';
import EndWorkoutModal from './EndWorkoutModal';
import { WorkoutPickerModal, bodyPartOf } from './WorkoutHome';
import { Check, RefreshCw, MoreHorizontal, LogOut, AlertTriangle, Feather } from 'lucide-react';
import { WORKOUT_PROGRAM } from '../../data/workoutProgram';
import { resolveExercise } from '../../utils/exerciseRegistry';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';
import SyncStatus from '../ui/SyncStatus';
import { FocusBadge } from '../ui/focus';
import ScaleGroup from '../ui/ScaleGroup';
import { applyEasyWeek, sessionProgress, finishKind } from '../../utils/sessionPlan';
import { kneeWarningFor } from '../../utils/kneeCheck';

// The workout as it applies to this session: easy-week sets, and any swapped-in exercises
function sessionWorkout(program, session) {
  const workout = session.easyWeek ? applyEasyWeek(program) : program;
  return { ...workout, supersets: workout.supersets.map(ss => ({ ...ss, exercises: ss.exercises.map(resolveExercise) })) };
}

const FINISH_TEXT = {
  full: 'Everything is done.',
  minimum: 'Pair A is done: this counts as your minimum workout.',
  partial: null,
};

const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function WorkoutSession() {
  const { activeSession, sessions, completeWorkout, switchSessionWorkout } = useWorkout();
  const [kneePain, setKneePain] = useState(null);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);
  const [showSwitchPicker, setShowSwitchPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const workout = sessionWorkout(WORKOUT_PROGRAM[activeSession.workoutId], activeSession);
  const elapsed = mmss(now - new Date(activeSession.startTime));
  const { done, total, unit } = sessionProgress(workout, activeSession);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const kind = finishKind(workout, activeSession);
  const kneeWarning = workout.kneeCheck ? kneeWarningFor(sessions, workout.id) : null;
  const needsKnee = !!workout.kneeCheck;

  // Count how many exercises from previous workout (if switched) still have logged sets
  const switchedFrom = activeSession.switchedFrom;
  const prevWorkout = switchedFrom ? WORKOUT_PROGRAM[switchedFrom] : null;
  const prevLoggedCount = prevWorkout
    ? prevWorkout.supersets.flatMap(ss => ss.exercises)
        .filter(ex => (activeSession.sets?.[ex.id] || []).length > 0).length
    : 0;

  const handleSwitch = (workoutId) => {
    switchSessionWorkout(workoutId);
    setShowSwitchPicker(false);
  };

  return (
    <div className="pb-8">
      {/* Sticky header */}
      <div className="sticky top-0 bg-floor border-b border-plate px-4 pt-4 pb-3 z-10">
        <div className="flex items-start justify-between gap-3 max-w-lg mx-auto">
          <div className="min-w-0">
            <h1 className="font-display font-bold uppercase text-[28px] leading-none truncate">
              {workout.day} · {bodyPartOf(workout)}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
              <FocusBadge workout={workout} className="flex-shrink-0" />
              <p className="text-sm text-dust tabular-nums">
                {elapsed} elapsed · {done} of {total} {unit}
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <IconButton aria-label="Switch workout or end early" onClick={() => setShowMenu(true)}>
              <MoreHorizontal size={20} />
            </IconButton>
            <button
              onClick={() => setShowCompleteConfirm(true)}
              className="h-11 px-4 rounded-input bg-teal text-floor font-display font-bold uppercase text-lg flex items-center gap-1.5"
            >
              <Check size={18} strokeWidth={3} />
              Finish
            </button>
          </div>
        </div>
        <div className="max-w-lg mx-auto mt-3">
          <div
            className="h-1.5 bg-plate rounded-full overflow-hidden"
            role="img"
            aria-label={`${done} of ${total} sets logged`}
          >
            <div className="h-full bg-orange rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <SyncStatus className="mt-2" />
        </div>
      </div>

      {/* Banner shown when workout was switched — reassures user that previous sets are saved */}
      {prevWorkout && prevLoggedCount > 0 && (
        <div className="mx-4 mt-3 bg-bench border border-seam rounded-tile px-4 py-3 flex items-start gap-2 max-w-lg sm:mx-auto">
          <RefreshCw size={16} className="text-teal mt-0.5 flex-shrink-0" />
          <p className="text-sm text-dust">
            Switched from <span className="font-bold text-chalk">{prevWorkout.name}</span>. {prevLoggedCount} exercise{prevLoggedCount !== 1 ? 's' : ''} already logged — all saved with this session.
          </p>
        </div>
      )}

      <div className="px-4 pt-4 space-y-5 max-w-lg mx-auto pb-28">
        {activeSession.easyWeek && (
          <div className="bg-bench border border-teal rounded-tile px-4 py-3 flex items-start gap-2">
            <Feather size={16} className="text-teal mt-0.5 flex-shrink-0" />
            <p className="text-sm text-chalk">Easy week · one set fewer and about 20% lighter. No increases this week.</p>
          </div>
        )}

        {kneeWarning && <KneeWarning warning={kneeWarning} />}

        {workout.warmUp && workout.warmUp.length > 0 && (
          <WarmUpSection warmUp={workout.warmUp} />
        )}

        {(workout.circuits || []).map(c => (
          <CircuitSection key={c.id} circuit={c} />
        ))}

        {workout.supersets.map((ss, i) => (
          <SupersetGroup key={ss.id} superset={ss} index={i} supersets={workout.supersets} />
        ))}

        {workout.accessory && workout.accessory.length > 0 && (
          <AccessorySection exercises={workout.accessory} />
        )}

        <FinisherSection finisher={workout.finisher} pickOne={workout.pickOneFinisher} />
      </div>

      <RestTimer />

      {/* "⋯" menu: switch workout / end early */}
      {showMenu && (
        <div className="fixed inset-0 bg-black/80 flex items-end justify-center z-[60]" onClick={() => setShowMenu(false)}>
          <div className="bg-bench border-t border-seam rounded-t-card w-full max-w-lg p-4 pb-8 space-y-2" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => { setShowMenu(false); setShowSwitchPicker(true); }}
              className="w-full min-h-[56px] flex items-center gap-3 px-4 rounded-tile bg-floor border border-seam text-chalk font-semibold"
            >
              <RefreshCw size={18} className="text-dust" /> Switch workout
            </button>
            <button
              onClick={() => { setShowMenu(false); setShowEndModal(true); }}
              className="w-full min-h-[56px] flex items-center gap-3 px-4 rounded-tile bg-floor border border-seam text-chalk font-semibold"
            >
              <LogOut size={18} className="text-dust" /> End early
            </button>
            <Button variant="secondary" onClick={() => setShowMenu(false)} className="w-full">Cancel</Button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showEndModal && (
        <EndWorkoutModal
          workout={workout}
          session={activeSession}
          onClose={() => setShowEndModal(false)}
        />
      )}

      {showCompleteConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-bench rounded-card p-6 w-full max-w-sm border border-seam space-y-4">
            <div>
              <h2 className="font-display font-bold uppercase text-2xl mb-2">Finish workout?</h2>
              <p className="text-dust text-sm">
                {FINISH_TEXT[kind] || `This saves what you've logged (${done} of ${total} ${unit}).`} Up next becomes tomorrow's workout.
              </p>
            </div>
            {needsKnee && (
              <ScaleGroup label="Knee pain during this session (0–10)" value={kneePain} onChange={setKneePain} />
            )}
            {needsKnee && kneePain !== null && kneePain > 5 && (
              <p className="text-sm text-brass">Above 5/10: knee-loading lifts won't go up next time. Your plan says to change that exercise first.</p>
            )}
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setShowCompleteConfirm(false)} className="flex-1">
                Cancel
              </Button>
              <button
                onClick={() => { completeWorkout(needsKnee ? { kneePain } : {}); setShowCompleteConfirm(false); }}
                disabled={needsKnee && kneePain === null}
                className="flex-1 min-h-[44px] rounded-input bg-teal text-floor font-display font-bold uppercase text-lg disabled:opacity-40"
              >
                Save workout
              </button>
            </div>
          </div>
        </div>
      )}

      {showSwitchPicker && (
        <WorkoutPickerModal
          currentId={activeSession.workoutId}
          onSelect={handleSwitch}
          onClose={() => setShowSwitchPicker(false)}
          title="Switch workout"
          description="Any sets already logged are kept and will save with this session."
        />
      )}
    </div>
  );
}

// Shown on a lower day when the last session of this workout failed the knee check
export function KneeWarning({ warning }) {
  return (
    <div className="bg-brass-deep border border-brass-edge rounded-tile px-4 py-3 flex items-start gap-2">
      <AlertTriangle size={16} className="text-brass mt-0.5 flex-shrink-0" />
      <div className="text-sm">
        <p className="font-bold text-brass">Knee check failed last time: {warning.reasons.join('; ')}.</p>
        <p className="text-chalk mt-0.5">Change the knee exercise first: raise the pins, lower the step or box, or drop the load.</p>
      </div>
    </div>
  );
}
