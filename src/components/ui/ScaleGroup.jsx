// 0–10 rating as two rows of 44px buttons (0–5, 6–10), so every target fits a phone.
export default function ScaleGroup({ label, value, onChange, max = 10 }) {
  const values = Array.from({ length: max + 1 }, (_, i) => i);
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-dust mb-1.5">{label}</p>
      <div className="grid grid-cols-6 gap-1.5" role="group" aria-label={label}>
        {values.map(v => {
          const selected = value === v;
          return (
            <button
              type="button"
              key={v}
              aria-pressed={selected}
              onClick={() => onChange(v)}
              className={`min-h-[44px] rounded-input font-display font-bold text-lg tabular-nums ${
                selected ? 'bg-chalk text-floor' : 'bg-floor border border-seam text-dust'
              }`}
            >
              {v}
            </button>
          );
        })}
      </div>
    </div>
  );
}
