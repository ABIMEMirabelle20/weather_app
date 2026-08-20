export default function WeatherBriefing({ briefing }) {
  if (!briefing) return null;
  const { greeting, headline, bestWindow, rainRisk, recommendation, icon } = briefing;

  return (
    <div className="glass-card briefing" id="briefing">
      <div className="briefing__header">
        <span className="briefing__eyebrow">Your Weather Briefing</span>
        <span className="briefing__icon">{icon}</span>
      </div>

      <p className="briefing__text">
        {greeting} — {headline}
      </p>

      <div className="briefing__stats">
        <div className="briefing__stat">
          <span className="briefing__stat-label">Meilleur moment pour sortir</span>
          <span className="briefing__stat-value">
            {bestWindow
              ? bestWindow.single
                ? `${bestWindow.start}h`
                : `${bestWindow.start}h – ${bestWindow.end}h`
              : "—"}
          </span>
        </div>
        <div className="briefing__stat">
          <span className="briefing__stat-label">Risque de pluie</span>
          <span className={`briefing__stat-value briefing__stat-value--${rainRisk.tone}`}>
            {rainRisk.level}
          </span>
        </div>
      </div>

      <p className="briefing__recommendation">💡 {recommendation}</p>
    </div>
  );
}
