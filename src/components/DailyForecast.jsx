import { getWeatherInfo } from "../utils/weatherCodes";

export default function DailyForecast({ daily, formatTemp }) {
  if (!daily.length) return null;

  return (
    <div className="glass-card forecast-row forecast-row--daily">
      {daily.map((d, i) => {
        const { icon } = getWeatherInfo(d.code);
        return (
          <div className="forecast-item forecast-item--static" key={i}>
            <p className="forecast-item__label">{d.day}</p>
            <p className="forecast-item__icon">{icon}</p>
            <p className="forecast-item__value">
              {formatTemp(d.tempMax)}
              <span className="forecast-item__min"> {formatTemp(d.tempMin)}</span>
            </p>
          </div>
        );
      })}
    </div>
  );
}
