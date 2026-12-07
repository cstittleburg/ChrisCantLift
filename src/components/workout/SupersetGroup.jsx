import { useState, useEffect, useRef } from 'react';
import { useWorkout } from '../../context/WorkoutContext';
import ExerciseCard from './ExerciseCard';
import { resolveExercise } from '../../utils/exerciseRegistry';
import { roundsCompleted } from '../../utils/sessionPlan';
import { ChevronDown, Check } from 'lucide-react';

const loggedCount = (session, ex) => (session?.sets?.[ex.id] || []).length;
// Optional exercises (e.g. banded leg extension) never hold up a pair. A section with
// only optional exercises (Saturday's Jefferson curl) is complete once its own sets are logged.
const isComplete = (session, exercises) => {
  const required = exercises.filter(ex => !ex.optional);
  return (required.length ? required : exercises).every(ex => loggedCount(session, ex) >= ex.sets);
};

// "Pair A" -> "A"; "Optional" -> "O"
const letterOf = (label) => (/\b([A-Z])$/.exec(label)?.[1]) || label.charAt(0).toUpperCase();

export default function SupersetGroup({ superset, index = 0, supersets = [superset] }) {
  const { activeSession, startRest } = useWorkout();
  const exercises = superset.exercises.map(resolveExercise);

  // The active pair is the first one that still has unlogged required sets
  const activeIndex = supersets.findIndex(ss => !isComplete(activeSession, ss.exercises.map(resolveExercise)));
  const complete = isComplete(activeSession, exercises);
  const isActive = index === activeIndex;

  const [userExpanded, setUserExpanded] = useState(false);
  const [openId, setOpenId] = useState(null);

  // Whose turn it is: the first unfinished exercise with the fewest sets logged
  // (required exercises first, so an optional one never jumps the queue)
  const counts = exercises.map(ex => loggedCount(activeSession, ex));
  const unfinished = exercises.filter((ex, i) => counts[i] < ex.sets);
  const queue = unfinished.some(ex => !ex.optional) ? unfinished.filter(ex => !ex.optional) : unfinished;
  const minLogged = queue.length ? Math.min(...queue.map(ex => loggedCount(activeSession, ex))) : 0;
  const turnId = queue.find(ex => loggedCount(activeSession, ex) === minLogged)?.id ?? exercises[0]?.id;

  // After any set is logged, hand focus back to whoever's turn it is
  const totalLogged = counts.reduce((a, b) => a + b, 0);
  useEffect(() => { setOpenId(null); }, [totalLogged]);

  // Finishing a round (one set of each) starts the rest timer
  const rounds = roundsCompleted(exercises, activeSession || {});
  const prevRounds = useRef(rounds);
  useEffect(() => {
    if (rounds > prevRounds.current) startRest(superset.restSeconds || 90);
    prevRounds.current = rounds;
  }, [rounds, startRest, superset.restSeconds]);

  const totalRounds = Math.max(...exercises.map(ex => ex.sets || 0));
  const round = Math.min(rounds + 1, totalRounds);
  const totalSets = exercises.reduce((n, ex) => n + (ex.sets || 0), 0);
  const letter = letterOf(superset.label);
  const names = exercises.map(e => e.name).join(' + ');

  // Collapsed: not reached yet, or finished (tap to open)
  if (!isActive && !userExpanded) {
    return (
      <button
        onClick={() => setUserExpanded(true)}
        aria-label={`${superset.label}: ${names}${complete ? ', done' : ''}`}
        className="w-full bg-bench border border-seam rounded-card px-4 min-h-[72px] py-3 flex items-center gap-4 text-left"
      >
        <span className={`font-display font-extrabold text-3xl w-6 flex-shrink-0 ${complete ? 'text-teal' : 'text-ash'}`}>{letter}</span>
        <div className="flex-1 min-w-0">
          <p className={`font-semibold truncate ${complete ? 'text-dust' : 'text-chalk'}`}>{names}</p>
          <p className="text-sm text-dust tabular-nums">
            {totalRounds} rounds · {totalLogged} of {totalSets} sets
          </p>
        </div>
        {complete
          ? <span className="w-8 h-8 rounded-full bg-teal text-floor flex items-center justify-center flex-shrink-0" aria-label="Finished"><Check size={18} strokeWidth={3} /></span>
          : <ChevronDown size={20} className="text-ash flex-shrink-0" />}
      </button>
    );
  }

  const shownId = openId ?? turnId;
  const single = exercises.length === 1;

  return (
    <div className="space-y-1.5" role="group" aria-label={superset.label}>
      <div className={`rounded-card overflow-hidden bg-bench ${isActive ? 'border-[1.5px] border-orange' : 'border border-seam'}`}>
        <button
          onClick={() => { if (!isActive) setUserExpanded(false); }}
          className={`w-full flex items-center justify-between px-4 min-h-[48px] ${isActive ? 'bg-orange-deep' : 'bg-plate'}`}
          aria-label={isActive ? undefined : `Collapse ${superset.label}`}
        >
          <span className={`font-display font-bold uppercase text-lg tracking-wide ${isActive ? 'text-orange' : complete ? 'text-teal' : 'text-chalk'}`}>
            {superset.label}
          </span>
          <span className="text-sm text-dust tabular-nums">
            {complete ? 'Done' : `Round ${round} of ${totalRounds}`}
          </span>
        </button>
        <div className="divide-y divide-seam">
          {exercises.map(ex => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              compact={!single && ex.id !== shownId}
              onExpand={() => setOpenId(ex.id)}
            />
          ))}
        </div>
      </div>
      {!single && (
        <p className="text-xs text-ash text-center">
          One set of each, back to back, then rest {superset.restSeconds === 90 ? '60–90' : superset.restSeconds} s
        </p>
      )}
    </div>
  );
}
