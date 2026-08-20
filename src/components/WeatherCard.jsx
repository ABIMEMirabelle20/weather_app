import { getWeatherInfo } from "../utils/weatherCodes";

export default function WeatherCard({ city, displayed, isPreview, formatTemp }) {
  const { label, icon } = getWeatherInfo(displayed.code);

  return (
    <div className="glass-card weather-card">
      <span className="weather-card__badge">
        {isPreview ? "Aperçu" : "En direct"}
      </span>
      <span className="weather-card__icon">{icon}</span>
      <p className="weather-card__temp">{formatTemp(displayed.temp)}</p>
      <p className="weather-card__label">{label}</p>
      <p className="weather-card__city">{city}</p>
    </div>
  );
}
