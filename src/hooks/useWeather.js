import { useCallback, useEffect, useState } from "react";

// API météo : Open-Meteo (gratuite, sans clé, sans quota bloquant)
// API ville : BigDataCloud reverse-geocoding (gratuite, sans clé)
export default function useWeather() {
  const [status, setStatus] = useState("loading"); // loading | error | success
  const [error, setError] = useState(null);
  const [city, setCity] = useState("");
  const [current, setCurrent] = useState(null); // { temp, code, isDay, feelsLike, humidity, wind }
  const [hourly, setHourly] = useState([]); // [{ time, temp, code, isDay }]
  const [daily, setDaily] = useState([]); // [{ day, tempMax, tempMin, code }]
  const [sun, setSun] = useState(null); // { sunrise, sunset, uvIndex }

  const fetchWeather = useCallback(async (lat, lon, cityLabel) => {
    setStatus("loading");
    setError(null);
    try {
      const meteoReq = fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
          `&current=temperature_2m,weather_code,is_day,apparent_temperature,relative_humidity_2m,wind_speed_10m,surface_pressure,visibility` +
          `&hourly=temperature_2m,weather_code,is_day,precipitation_probability,uv_index,wind_speed_10m` +
          `&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset,uv_index_max,precipitation_probability_max` +
          `&timezone=auto`
      );

      // Si l'appelant a déjà un nom de ville (recherche manuelle), pas besoin
      // de reverse-geocoding — sinon on déduit la ville depuis les coordonnées.
      const villeReq = cityLabel
        ? Promise.resolve(null)
        : fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=fr`
          );

      const [meteoRes, villeRes] = await Promise.all([meteoReq, villeReq]);

      if (!meteoRes.ok) throw new Error("Service météo indisponible");
      const data = await meteoRes.json();

      if (cityLabel) {
        setCity(cityLabel);
      } else {
        const villeData = await villeRes.json().catch(() => ({}));
        setCity(villeData.city || villeData.locality || "Position inconnue");
      }

      setCurrent({
        temp: Math.round(data.current.temperature_2m),
        code: data.current.weather_code,
        isDay: data.current.is_day === 1,
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: Math.round(data.current.relative_humidity_2m),
        wind: Math.round(data.current.wind_speed_10m),
        pressure: Math.round(data.current.surface_pressure),
        visibility: Math.round(data.current.visibility / 1000), // m -> km
      });

      // Index 0 de hourly = l'heure "actuelle" côté Open-Meteo : on la garde
      // à part (rainNowProbability, uvNow) pour les modules d'intelligence,
      // en plus des 7 heures suivantes déjà utilisées par l'UI existante.
      setHourly(
        data.hourly.time.slice(1, 8).map((t, i) => ({
          time: new Date(t).getHours(),
          temp: Math.round(data.hourly.temperature_2m[i + 1]),
          code: data.hourly.weather_code[i + 1],
          isDay: data.hourly.is_day[i + 1] === 1,
          rainProbability: data.hourly.precipitation_probability[i + 1] ?? 0,
          uvIndex: Math.round(data.hourly.uv_index[i + 1] ?? 0),
          wind: Math.round(data.hourly.wind_speed_10m[i + 1] ?? 0),
        }))
      );

      setDaily(
        data.daily.time.slice(1, 8).map((t, i) => ({
          day: new Date(t).toLocaleDateString("fr-FR", { weekday: "short" }),
          tempMax: Math.round(data.daily.temperature_2m_max[i + 1]),
          tempMin: Math.round(data.daily.temperature_2m_min[i + 1]),
          code: data.daily.weather_code[i + 1],
        }))
      );

      setSun({
        sunrise: new Date(data.daily.sunrise[0]).toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        sunset: new Date(data.daily.sunset[0]).toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        uvIndex: Math.round(data.daily.uv_index_max[0]),
        rainProbabilityMax: data.daily.precipitation_probability_max[0] ?? 0,
        tempMaxTomorrow: Math.round(data.daily.temperature_2m_max[1]),
        tempMaxToday: Math.round(data.daily.temperature_2m_max[0]),
      });

      setStatus("success");
    } catch (err) {
      console.error("Erreur API météo :", err);
      setStatus("error");
      setError("Impossible de récupérer la météo. Réessayez plus tard.");
    }
  }, []);

  // Démarrage automatique : géolocalisation par IP (quasi instantanée, aucune
  // demande de permission navigateur) plutôt que navigator.geolocation seul.
  // L'ancienne version attendait indéfiniment la réponse à la popup de
  // permission (pas de timeout défini) : sur certains navigateurs/appareils
  // ça pouvait bloquer l'app 2-3 minutes avant le premier affichage. Ici, le
  // premier rendu ne dépend plus jamais de cette popup.
  useEffect(() => {
    let cancelled = false;

    async function autoLocate() {
      try {
        const res = await fetch("https://ipapi.co/json/");
        if (!res.ok) throw new Error("Localisation par IP indisponible");
        const data = await res.json();
        if (cancelled) return;
        if (typeof data.latitude === "number" && typeof data.longitude === "number") {
          fetchWeather(data.latitude, data.longitude, data.city || undefined);
          return;
        }
        throw new Error("Coordonnées manquantes");
      } catch (err) {
        if (cancelled) return;
        console.warn("Localisation par IP indisponible, position par défaut :", err);
        // Filet de sécurité : l'app affiche toujours quelque chose au premier
        // chargement, même hors ligne ou si le service IP est bloqué.
        fetchWeather(6.3703, 2.3912, "Cotonou");
      }
    }

    autoLocate();
    return () => {
      cancelled = true;
    };
  }, [fetchWeather]);

  // Localisation précise optionnelle (GPS/Wi-Fi du navigateur), déclenchée
  // uniquement à la demande de l'utilisateur (bouton 📍) — jamais au chargement,
  // pour ne jamais bloquer le premier affichage sur la popup de permission.
  const useMyPreciseLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => fetchWeather(position.coords.latitude, position.coords.longitude),
      () => {
        // Échec ou refus : on garde silencieusement la position IP déjà affichée.
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 5 * 60 * 1000 }
    );
  }, [fetchWeather]);

  return {
    status,
    error,
    city,
    current,
    hourly,
    daily,
    sun,
    fetchWeather,
    useMyPreciseLocation,
  };
}
