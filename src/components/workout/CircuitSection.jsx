import { useWorkout } from '../../context/WorkoutContext';
import { Check, RotateCcw } from 'lucide-react';
import { GuideButton } from './GuideModal';
import Button from '../ui/Button';
import SectionLabel from '../ui/SectionLabel';

/**
 * A circuit (Wed and Sat short days): do each exercise once, back to back, and check
 * off the whole round. Rounds are logged, not individual sets or weights.
 */
export default function CircuitSection({ circuit }) {
  const { activeSession, logCircuitRound, startRest } = useWorkout();
  const done = Math.min(activeSession?.circuitRounds?.[circuit.id] || 0, circuit.rounds);
  const finished = done >= circuit.rounds;

  const completeRound = () => {
    logCircuitRound(circuit.id, 1);
    if (done + 1 < circuit.rounds) startRest(circuit.restSeconds || 60);
  };

  return (
    <section className={`bg-bench rounded-card overflow-hidden ${finished ? 'border border-seam' : 'border-[1.5px] border-orange'}`}>
      <div className={`flex items-center justify-between px-4 min-h-[48px] ${finished ? 'bg-plate' : 'bg-orange-deep'}`}>
        <SectionLabel as="span">{circuit.label} · {circuit.rounds} rounds</SectionLabel>
        <span className="text-sm text-dust tabular-nums">
          {finished ? 'Done' : `Round ${done + 1} of ${circuit.rounds}`}
        </span>
      </div>

      <ul className="divide-y divide-seam">
        {circuit.exercises.map(ex => (
          <li key={ex.id} className="px-4 py-2 min-h-[56px] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-chalk">{ex.name}</p>
              <p className="text-sm text-dust">{ex.perRound}</p>
            </div>
            <GuideButton exerciseId={ex.id} name={ex.name} className="flex-shrink-0" />
          </li>
        ))}
      </ul>

      <div className="px-4 pb-4 pt-2 space-y-2">
        {!finished ? (
          <Button onClick={completeRound} className="w-full">
            <Check size={20} strokeWidth={3} />
            Round {done + 1} done
          </Button>
        ) : (
          <p className="min-h-[44px] flex items-center justify-center text-teal font-bold">
            <Check size={18} className="mr-1.5" /> All rounds done
          </p>
        )}
        {done > 0 && (
          <button
            onClick={() => logCircuitRound(circuit.id, -1)}
            className="w-full min-h-[44px] flex items-center justify-center gap-1.5 text-sm text-dust underline underline-offset-2"
          >
            <RotateCcw size={14} /> Undo last round
          </button>
        )}
        <p className="text-xs text-ash text-center">Each exercise once, back to back, then rest about {circuit.restSeconds || 60} s</p>
      </div>
    </section>
  );
}
