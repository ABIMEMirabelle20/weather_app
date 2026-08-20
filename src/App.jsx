import { useMemo, useState } from "react";
import WeatherScene from "./components/WeatherScene";
import WeatherCard from "./components/WeatherCard";
import TimelineScrubber from "./components/TimelineScrubber";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import DetailsGrid from "./components/DetailsGrid";
import CitySearch from "./components/CitySearch";
import NavMenu from "./components/NavMenu";
import WeatherBriefing from "./components/WeatherBriefing";
import ActivityAdvisor from "./components/ActivityAdvisor";
import OutfitAdvisor from "./components/OutfitAdvisor";
import WeatherMap from "./components/WeatherMap";
import useWeather from "./hooks/useWeather";
import { getWeatherInfo } from "./utils/weatherCodes";
import { buildBriefing, computeActivityScores, getOutfitRecommendation } from "./utils/weatherIntelligence";
import "./App.css";

export default function App() {
  const { status, error, city, current, hourly, daily, sun, fetchWeather, useMyPreciseLocation } =
    useWeather();

  // 0 = météo actuelle (en direct) ; 1..7 = aperçu de l'heure hourly[i-1]
  const [previewIndex, setPreviewIndex] = useState(0);
  const [unit, setUnit] = useState("C");

  const formatTemp = (celsius) => {
    const value = unit === "C" ? celsius : Math.round((celsius * 9) / 5 + 32);
    return `${value}°`;
  };

  const displayed = useMemo(() => {
    if (!current) return null;
    if (previewIndex === 0) return current;
    return hourly[previewIndex - 1] ?? current;
  }, [current, hourly, previewIndex]);

  const category = useMemo(() => {
    if (!displayed) return "clear";
    return getWeatherInfo(displayed.code).category;
  }, [displayed]);

  const isDay = displayed ? displayed.isDay : true;

  // Le Briefing, les activités et la tenue portent sur "aujourd'hui" en
  // temps réel : ils utilisent toujours `current`/`hourly`, jamais l'heure
  // survolée sur la timeline (`displayed`), pour rester cohérents même quand
  // l'utilisateur explore les prévisions.
  const briefing = useMemo(
    () => buildBriefing({ current, hourly, daily, sun, city }),
    [current, hourly, daily, sun, city]
  );
  const activities = useMemo(() => computeActivityScores(current, hourly), [current, hourly]);
  const outfit = useMemo(() => getOutfitRecommendation(current, hourly), [current, hourly]);

  function handleCitySelect(lat, lon, label) {
    setPreviewIndex(0);
    fetchWeather(lat, lon, label);
  }

  return (
    <div className={`app app--${category}${isDay ? "" : "-night"}`}>
      <WeatherScene category={category} isDay={isDay} />

      <main className="panel">
        <NavMenu unit={unit} onUnitChange={setUnit} onLocateMe={useMyPreciseLocation} />

        <CitySearch onSelect={handleCitySelect} />

        {status === "loading" && <p className="state-msg">Localisation en cours…</p>}
        {status === "error" && <p className="state-msg state-msg--error">{error}</p>}

        {status === "success" && displayed && (
          <>
            <WeatherCard
              city={city}
              displayed={displayed}
              isPreview={previewIndex !== 0}
              formatTemp={formatTemp}
            />
            <WeatherBriefing briefing={briefing} />
            <TimelineScrubber hourly={hourly} index={previewIndex} onChange={setPreviewIndex} />
            <HourlyForecast
              hourly={hourly}
              activeIndex={previewIndex}
              onSelect={setPreviewIndex}
              formatTemp={formatTemp}
            />
            <ActivityAdvisor activities={activities} />
            <OutfitAdvisor outfit={outfit} />
            <DetailsGrid current={current} sun={sun} formatTemp={formatTemp} />
            <DailyForecast daily={daily} formatTemp={formatTemp} />
            <WeatherMap />
          </>
        )}
      </main>
    </div>
  );
}
