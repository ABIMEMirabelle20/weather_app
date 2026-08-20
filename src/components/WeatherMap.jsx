import { useState } from "react";
import { getWeatherInfo } from "../utils/weatherCodes";

// Coordonnées réelles des 7 villes. La carte affichée est une silhouette
// stylisée (pas un tracé géographique précis du Bénin) sur laquelle les
// marqueurs sont positionnés proportionnellement à ces coordonnées — donc les
// positions relatives (nord/sud, est/ouest) sont correctes même si le contour
// est simplifié.
const CITIES = [
  { name: "Cotonou", lat: 6.3703, lon: 2.3912 },
  { name: "Porto-Novo", lat: 6.4969, lon: 2.6289 },
  { name: "Abomey-Calavi", lat: 6.4491, lon: 2.3554 },
  { name: "Bohicon", lat: 7.1783, lon: 2.0667 },
  { name: "Parakou", lat: 9.3372, lon: 2.6303 },
  { name: "Djougou", lat: 9.7085, lon: 1.6663 },
  { name: "Natitingou", lat: 10.3042, lon: 1.3796 },
];

const BOUNDS = { latMin: 6.1, latMax: 12.4, lonMin: 0.7, lonMax: 3.9 };

function toPosition({ lat, lon }) {
  const x = ((lon - BOUNDS.lonMin) / (BOUNDS.lonMax - BOUNDS.lonMin)) * 100;
  const y = 100 - ((lat - BOUNDS.latMin) / (BOUNDS.latMax - BOUNDS.latMin)) * 100;
  return { x, y };
}

export default function WeatherMap() {
  const [selected, setSelected] = useState(null);
  const [weatherByCity, setWeatherByCity] = useState({});
  const [loadingCity, setLoadingCity] = useState(null);
  const [errorCity, setErrorCity] = useState(null);

  async function handleSelect(cityObj) {
    setSelected(cityObj.name);

    if (weatherByCity[cityObj.name]) return; // déjà en cache, pas de refetch

    setLoadingCity(cityObj.name);
    setErrorCity(null);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${cityObj.lat}&longitude=${cityObj.lon}` +
          `&current=temperature_2m,weather_code,is_day,relative_humidity_2m,wind_speed_10m&timezone=auto`
      );
      if (!res.ok) throw new Error("Service météo indisponible");
      const data = await res.json();
      setWeatherByCity((prev) => ({
        ...prev,
        [cityObj.name]: {
          temp: Math.round(data.current.temperature_2m),
          code: data.current.weather_code,
          isDay: data.current.is_day === 1,
          humidity: Math.round(data.current.relative_humidity_2m),
          wind: Math.round(data.current.wind_speed_10m),
        },
      }));
    } catch {
      setErrorCity(cityObj.name);
    } finally {
      setLoadingCity(null);
    }
  }

  const selectedWeather = selected ? weatherByCity[selected] : null;
  const selectedInfo = selectedWeather ? getWeatherInfo(selectedWeather.code) : null;

  return (
    <div className="glass-card benin-map" id="benin-map">
      <span className="section-eyebrow">🇧🇯 Weather in Benin</span>

      <div className="benin-map__layout">
        <div className="benin-map__canvas">
          <svg viewBox="0 0 100 100" className="benin-map__shape" aria-hidden="true">
            <polygon
              points="46,2 58,5 64,15 60,27 67,41 59,55 64,71 55,85 60,97 43,98 38,86 42,72 35,58 39,44 31,30 37,16"
              className="benin-map__fill"
            />
          </svg>

          {CITIES.map((c) => {
            const { x, y } = toPosition(c);
            const isActive = selected === c.name;
            return (
              <button
                key={c.name}
                type="button"
                className={`benin-map__marker ${isActive ? "is-active" : ""}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={() => handleSelect(c)}
              >
                <span className="benin-map__dot" />
                <span className="benin-map__marker-label">{c.name}</span>
              </button>
            );
          })}
        </div>

        <div className="benin-map__detail">
          {!selected && (
            <p className="benin-map__hint">Sélectionnez une ville sur la carte pour voir sa météo.</p>
          )}

          {selected && loadingCity === selected && (
            <p className="benin-map__hint">Chargement de la météo à {selected}…</p>
          )}

          {selected && errorCity === selected && loadingCity !== selected && !selectedWeather && (
            <p className="benin-map__hint benin-map__hint--error">
              Météo indisponible pour {selected}. Réessayez.
            </p>
          )}

          {selectedWeather && selectedInfo && (
            <>
              <h3 className="benin-map__city">{selected}</h3>
              <p className="benin-map__temp">
                {selectedInfo.icon} {selectedWeather.temp}°
              </p>
              <p className="benin-map__label">{selectedInfo.label}</p>
              <div className="benin-map__stats">
                <span>💧 {selectedWeather.humidity}%</span>
                <span>💨 {selectedWeather.wind} km/h</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
