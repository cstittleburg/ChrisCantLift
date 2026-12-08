import { useWorkout } from '../../context/WorkoutContext';
import { Check, Circle } from 'lucide-react';
import SectionLabel from '../ui/SectionLabel';

/**
 * Finisher: one minutes box per line (the four cardio lines, plus yoga/walk on weekends).
 * Typing saves straight away; clearing a box, or 0, removes that entry.
 * `note` is the plan's suggestion for the day, shown as "Plan: ...".
 */
export default function FinisherSection({ finisher, note }) {
  const { activeSession, logFinisher } = useWorkout();
  const done = activeSession?.finisherDone || {};

  if (!finisher || finisher.length === 0) return null;

  const setMinutes = (id, value) => {
    const minutes = parseInt(value, 10);
    logFinisher(id, minutes > 0 ? { done: true, duration: minutes } : null);
  };

  return (
    <section className="bg-bench border border-seam rounded-card overflow-hidden">
      <div className="px-4 pt-4 pb-2">
        <SectionLabel>Finisher</SectionLabel>
        {note && <p className="text-sm text-dust mt-1">Plan: {note}</p>}
      </div>
      <div className="divide-y divide-seam">
        {finisher.map(exercise => {
          const entry = done[exercise.id];
          return (
            <label key={exercise.id} className="px-4 py-2 min-h-[60px] flex items-center gap-3">
              {entry
                ? <span className="w-7 h-7 rounded-full bg-teal text-floor flex items-center justify-center flex-shrink-0"><Check size={16} strokeWidth={3} /></span>
                : <Circle size={26} className="text-seam flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className={`font-semibold ${entry ? 'text-chalk' : 'text-dust'}`}>{exercise.name}</p>
                {exercise.note && <p className="text-sm text-dust">{exercise.note}</p>}
              </div>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                aria-label={`${exercise.name} minutes`}
                placeholder="—"
                value={entry?.duration ?? ''}
                onChange={e => setMinutes(exercise.id, e.target.value)}
                className="w-20 h-11 bg-floor border border-seam rounded-input text-chalk font-display font-bold text-xl text-center tabular-nums placeholder-ash flex-shrink-0"
              />
              <span className="text-sm text-dust w-7 flex-shrink-0">min</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
