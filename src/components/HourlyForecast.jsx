import { getWeatherInfo } from "../utils/weatherCodes";

export default function HourlyForecast({ hourly, activeIndex, onSelect, formatTemp }) {
  if (!hourly.length) return null;

  return (
    <div className="glass-card forecast-row">
      {hourly.map((h, i) => {
        const { icon } = getWeatherInfo(h.code);
        const isActive = activeIndex === i + 1;
        return (
          <button
            type="button"
            className={`forecast-item${isActive ? " forecast-item--active" : ""}`}
            key={i}
            onClick={() => onSelect(i + 1)}
          >
            <p className="forecast-item__label">{h.time}h</p>
            <p className="forecast-item__icon">{icon}</p>
            <p className="forecast-item__value">{formatTemp(h.temp)}</p>
          </button>
        );
      })}
    </div>
  );
}
