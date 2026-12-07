// One shared map for how a workout's type looks, used on every screen.
export const FOCUS = {
  lower: { label: 'Lower', text: 'text-orange', bg: 'bg-orange', dot: 'bg-orange' },
  upper: { label: 'Upper', text: 'text-brass',  bg: 'bg-brass',  dot: 'bg-brass' },
  short: { label: 'Short', text: 'text-teal',   bg: 'bg-teal',   dot: 'bg-teal' },
};

export const focusOf = (workout) => FOCUS[workout?.focus] || FOCUS.short;

// Filled badge in the workout's color. Shows its theme ("Hinge & glutes") when it has one.
export function FocusBadge({ workout, className = '' }) {
  const f = focusOf(workout);
  return (
    <span className={`${f.bg} text-floor font-display font-bold uppercase tracking-wide text-sm px-2 py-0.5 rounded-lg ${className}`}>
      {workout?.subtitle || f.label}
    </span>
  );
}
