export default function DetailsGrid({ current, sun, formatTemp }) {
  if (!current || !sun) return null;

  const items = [
    { label: "Ressenti", value: formatTemp(current.feelsLike), icon: "🌡️" },
    { label: "Humidité", value: `${current.humidity}%`, icon: "💧" },
    { label: "Vent", value: `${current.wind} km/h`, icon: "💨" },
    { label: "Indice UV", value: sun.uvIndex, icon: "🔆" },
    { label: "Lever", value: sun.sunrise, icon: "🌅" },
    { label: "Coucher", value: sun.sunset, icon: "🌇" },
  ];

  return (
    <div className="details-grid">
      {items.map((item) => (
        <div className="glass-card details-grid__item" key={item.label}>
          <span className="details-grid__icon">{item.icon}</span>
          <p className="details-grid__value">{item.value}</p>
          <p className="details-grid__label">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
