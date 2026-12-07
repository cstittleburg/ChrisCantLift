import { useState } from 'react';
import { X, Info } from 'lucide-react';
import { getExerciseGuide } from '../../data/exerciseGuides';

/**
 * "How to" button for an exercise. Renders nothing when the exercise has no guide.
 * Pass the resolved exercise ID, so a swapped-in exercise shows its own guide.
 */
export function GuideButton({ exerciseId, name, className = '' }) {
  const [open, setOpen] = useState(false);
  const guide = getExerciseGuide(exerciseId);
  if (!guide) return null;
  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        aria-label={`How to: ${name}`}
        className={`inline-flex items-center gap-1 min-h-[44px] px-2 -mx-2 text-sm font-semibold text-teal ${className}`}
      >
        <Info size={16} /> How to
      </button>
      {open && <GuideModal guide={guide} onClose={() => setOpen(false)} />}
    </>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-dust mb-1.5">{title}</h3>
      {children}
    </section>
  );
}

const List = ({ items, ordered = false }) => {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={`${ordered ? 'list-decimal' : 'list-disc'} pl-5 space-y-1 text-sm text-chalk leading-relaxed`}>
      {items.map((t, i) => <li key={i}>{t}</li>)}
    </Tag>
  );
};

export default function GuideModal({ guide, onClose }) {
  const titleId = `guide-title-${guide.id}`;
  return (
    <div className="fixed inset-0 bg-black/85 flex items-end sm:items-center justify-center z-[70]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-bench border-t sm:border border-seam rounded-t-card sm:rounded-card w-full max-w-lg max-h-[92vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 border-b border-seam">
          <div>
            <h2 id={titleId} className="font-display font-bold uppercase text-2xl leading-tight">{guide.name}</h2>
            <p className="text-sm text-dust mt-1">{guide.why}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="w-11 h-11 -mr-2 -mt-1 flex items-center justify-center text-dust flex-shrink-0">
            <X size={22} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-5">
          <div>
            <a href={guide.image.src} target="_blank" rel="noreferrer" className="block bg-white rounded-tile p-2">
              <img src={guide.image.src} alt={guide.image.alt} className="w-full h-auto" />
            </a>
            <p className="text-xs text-ash text-center mt-1.5">Tap the picture to open it full size</p>
          </div>
          <Section title="Setup"><List items={guide.setup} /></Section>
          <Section title="Steps"><List items={guide.steps} ordered /></Section>
          <Section title="Cues"><List items={guide.cues} /></Section>
          <Section title="How to progress"><List items={guide.progress} ordered /></Section>
          {guide.notes?.length > 0 && <Section title="Notes"><List items={guide.notes} /></Section>}
          {guide.changeIf && (
            <Section title="Change it if">
              <p className="text-sm text-chalk leading-relaxed">{guide.changeIf}</p>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
