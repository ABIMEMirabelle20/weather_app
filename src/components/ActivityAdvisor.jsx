export default function ActivityAdvisor({ activities }) {
  if (!activities?.length) return null;

  return (
    <div className="glass-card activities" id="activities">
      <span className="section-eyebrow">Today's Activities</span>

      <ul className="activities__list">
        {activities.map((a) => (
          <li className="activities__item" key={a.label}>
            <div className="activities__top">
              <span className="activities__name">
                {a.icon} {a.label}
              </span>
              <span className="activities__score">{a.score}%</span>
            </div>
            <div className="activities__bar">
              <div className="activities__bar-fill" style={{ width: `${a.score}%` }} />
            </div>
            <p className="activities__reason">{a.reason}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
