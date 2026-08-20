export default function TimelineScrubber({ hourly, index, onChange }) {
  if (!hourly.length) return null;
  const max = hourly.length;

  const label =
    index === 0
      ? "En direct, maintenant"
      : `Dans ${index}h · ${hourly[index - 1].time}h`;

  return (
    <div className="glass-card scrubber">
      <div className="scrubber__header">
        <span className="scrubber__title">Explorer le ciel</span>
        <span className="scrubber__label">{label}</span>
      </div>

      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={index}
        onChange={(e) => onChange(Number(e.target.value))}
        className="scrubber__input"
        aria-label="Prévisualiser les prochaines heures"
      />

      <div className="scrubber__ticks">
        <span>Maintenant</span>
        <span>+{max}h</span>
      </div>
    </div>
  );
}
