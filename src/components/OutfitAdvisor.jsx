export default function OutfitAdvisor({ outfit }) {
  if (!outfit) return null;
  const { items, reason } = outfit;

  return (
    <div className="glass-card outfit" id="outfit">
      <span className="section-eyebrow">What should I wear?</span>

      <ul className="outfit__list">
        {items.map((item) => (
          <li className="outfit__item" key={item.label}>
            <span className="outfit__icon">{item.icon}</span>
            <span className="outfit__label">{item.label}</span>
          </li>
        ))}
      </ul>

      <p className="outfit__reason">
        <span className="outfit__reason-title">Pourquoi ?</span> {reason}
      </p>
    </div>
  );
}
