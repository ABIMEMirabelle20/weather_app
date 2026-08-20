import { getWeatherInfo } from "./weatherCodes";

// ---------------------------------------------------------------------------
// Ce module transforme les données météo brutes (Open-Meteo) en texte et en
// scores exploitables par l'UI (Briefing, Activités, Tenue). Tout est calculé
// localement avec des règles explicites — aucune clé API requise. Si une vraie
// IA générative est branchée plus tard (ex. via une fonction serverless), il
// suffit de remplacer `buildBriefing` par un appel réseau qui reçoit le même
// payload météo et retourne la même forme { greeting, headline, bestWindow,
// rainRisk, recommendation } : le reste de l'app n'a rien à changer.
// ---------------------------------------------------------------------------

function greetingForHour(hour) {
  if (hour < 5) return "Bonne nuit";
  if (hour < 12) return "Bonjour";
  if (hour < 18) return "Bon après-midi";
  return "Bonsoir";
}

// Cherche la plage d'heures consécutives la plus favorable à une sortie
// (parmi les heures de jour disponibles dans `hourly`), en pénalisant la
// pluie et le vent fort.
function findBestWindow(hourly) {
  const dayHours = hourly.filter((h) => h.isDay);
  if (dayHours.length === 0) return null;

  const scored = dayHours.map((h) => ({
    ...h,
    favorability: 100 - h.rainProbability * 1.2 - Math.max(0, h.wind - 15) * 1.5,
  }));

  const goodOnes = scored.filter((h) => h.favorability >= 60);
  const pool = goodOnes.length > 0 ? goodOnes : scored;

  const hours = pool.map((h) => h.time).sort((a, b) => a - b);
  const start = hours[0];
  const end = hours[hours.length - 1];
  return { start, end, single: start === end };
}

function rainRiskLevel(maxProbability) {
  if (maxProbability >= 60) return { level: "Élevé", tone: "high" };
  if (maxProbability >= 30) return { level: "Modéré", tone: "medium" };
  return { level: "Faible", tone: "low" };
}

export function buildBriefing({ current, hourly, daily, sun, city }) {
  if (!current || !hourly?.length || !sun) return null;

  const now = new Date().getHours();
  const info = getWeatherInfo(current.code);
  const maxRain = Math.max(current.humidity > 0 ? 0 : 0, sun.rainProbabilityMax ?? 0, ...hourly.map((h) => h.rainProbability));
  const risk = rainRiskLevel(maxRain);
  const window = findBestWindow(hourly);

  const isHot = current.feelsLike >= 32;
  const isMild = current.feelsLike >= 20 && current.feelsLike < 32;
  const isCool = current.feelsLike < 20;
  const isHumid = current.humidity >= 70;

  let headline = `${info.label} à ${city || "votre position"} aujourd'hui.`;
  if (isHot && isHumid) headline = `Journée chaude et humide à ${city || "votre position"}.`;
  else if (isHot) headline = `Journée chaude à ${city || "votre position"}.`;
  else if (isCool) headline = `Journée plus fraîche à ${city || "votre position"}.`;

  let recommendation;
  const rainAfternoon = hourly.some((h) => h.time >= 15 && h.rainProbability >= 40);
  if (risk.tone === "high") {
    recommendation = "Prévoyez un parapluie, la pluie est probable une bonne partie de la journée.";
  } else if (rainAfternoon) {
    recommendation = "Gardez un parapluie à portée si vous sortez encore après 15h.";
  } else if (isHot) {
    recommendation = "Pensez à vous hydrater et à limiter l'exposition en milieu de journée.";
  } else {
    recommendation = "Conditions stables, aucune précaution particulière à prévoir.";
  }

  return {
    greeting: greetingForHour(now),
    headline,
    bestWindow: window,
    rainRisk: risk,
    recommendation,
    icon: info.icon,
  };
}

// ---------------------------------------------------------------------------
// Today's Activities — scores 0-100 calculés à partir des conditions du
// moment (température ressentie, humidité, vent, probabilité de pluie, UV).
// ---------------------------------------------------------------------------

function clampScore(score) {
  return Math.max(5, Math.min(99, Math.round(score)));
}

export function computeActivityScores(current, hourly) {
  if (!current) return [];

  const avgRain =
    hourly?.length > 0
      ? Math.round(hourly.slice(0, 4).reduce((sum, h) => sum + h.rainProbability, 0) / Math.min(4, hourly.length))
      : 0;
  const uvNow = hourly?.[0]?.uvIndex ?? 0;

  const { feelsLike, humidity, wind } = current;

  const activities = [
    {
      icon: "🏃",
      label: "Running",
      score: 100 - Math.max(0, feelsLike - 24) * 3 - Math.max(0, humidity - 60) * 0.6 - avgRain * 0.8,
      factors: [
        feelsLike > 28 && "chaleur ressentie élevée",
        humidity > 70 && "humidité élevée",
        avgRain > 40 && "risque de pluie",
      ],
    },
    {
      icon: "🚶",
      label: "Walking",
      score: 100 - Math.max(0, feelsLike - 30) * 2 - avgRain * 0.9 - Math.max(0, wind - 30) * 1,
      factors: [feelsLike > 33 && "forte chaleur", avgRain > 40 && "risque de pluie"],
    },
    {
      icon: "🚲",
      label: "Cycling",
      score: 100 - Math.max(0, wind - 15) * 2.2 - avgRain * 1 - Math.max(0, feelsLike - 30) * 1.5,
      factors: [wind > 25 && "vent soutenu", avgRain > 40 && "risque de pluie"],
    },
    {
      icon: "🏖️",
      label: "Beach",
      score: 100 - Math.max(0, 26 - feelsLike) * 3 - avgRain * 1.3 - Math.max(0, wind - 25) * 1,
      factors: [feelsLike < 24 && "température un peu fraîche", avgRain > 30 && "risque de pluie"],
    },
    {
      icon: "📸",
      label: "Outdoor photography",
      score: 100 - avgRain * 1.1 - Math.max(0, wind - 30) * 1.2,
      factors: [avgRain > 40 && "risque de pluie", wind > 30 && "vent fort (stabilité difficile)"],
    },
    {
      icon: "🏠",
      label: "Stay indoors",
      score: 30 + avgRain * 0.7 + Math.max(0, feelsLike - 34) * 2 + Math.max(0, wind - 35) * 1,
      factors: [avgRain > 50 && "forte pluie attendue", feelsLike > 36 && "chaleur extrême"],
    },
  ];

  return activities.map((a) => {
    const factors = a.factors.filter(Boolean);
    const score = clampScore(a.score);
    let reason;
    if (factors.length === 0) {
      reason = score >= 80 ? "Conditions favorables sur toute la ligne." : "Conditions correctes, sans facteur limitant majeur.";
    } else {
      reason = `${score >= 60 ? "Bonnes conditions globales" : "Conditions limitées"}, ${factors.join(" et ")}.`;
      reason = reason.charAt(0).toUpperCase() + reason.slice(1);
    }
    return { icon: a.icon, label: a.label, score, reason };
  });
}

// ---------------------------------------------------------------------------
// Outfit Advisor
// ---------------------------------------------------------------------------

export function getOutfitRecommendation(current, hourly) {
  if (!current) return null;

  const { feelsLike, humidity, wind } = current;
  const rainSoon = (hourly ?? []).slice(0, 4).some((h) => h.rainProbability >= 40);
  const uvNow = hourly?.[0]?.uvIndex ?? 0;

  const items = [];
  const reasons = [];

  if (feelsLike >= 30) {
    items.push({ icon: "👕", label: "T-shirt léger et respirant" });
    items.push({ icon: "🩳", label: "Short ou pantalon léger" });
    reasons.push("température ressentie élevée");
  } else if (feelsLike >= 20) {
    items.push({ icon: "👕", label: "T-shirt ou chemise légère" });
    items.push({ icon: "👖", label: "Pantalon léger" });
  } else if (feelsLike >= 12) {
    items.push({ icon: "🧥", label: "Veste légère" });
    items.push({ icon: "👖", label: "Pantalon" });
    reasons.push("température ressentie modérée");
  } else {
    items.push({ icon: "🧥", label: "Veste chaude" });
    items.push({ icon: "🧣", label: "Écharpe" });
    reasons.push("température ressentie basse");
  }

  items.push({ icon: "👟", label: "Chaussures confortables" });

  if (humidity >= 70 && feelsLike >= 26) {
    reasons.push("humidité élevée");
  }

  if (rainSoon) {
    items.push({ icon: "☂️", label: "Parapluie ou coupe-vent imperméable" });
    reasons.push("pluie probable dans les prochaines heures");
  }

  if (wind >= 25) {
    items.push({ icon: "🧢", label: "Éviter les accessoires légers (vent soutenu)" });
    reasons.push("vent fort");
  }

  if (uvNow >= 6) {
    items.push({ icon: "🧴", label: "Crème solaire" });
    items.push({ icon: "🕶️", label: "Lunettes de soleil" });
    reasons.push("indice UV élevé");
  }

  const reason =
    reasons.length > 0
      ? `${reasons[0].charAt(0).toUpperCase() + reasons[0].slice(1)}${reasons.length > 1 ? " et " + reasons.slice(1).join(", ") : ""} rendent cette tenue plus adaptée.`
      : "Conditions stables, tenue standard recommandée.";

  return { items, reason };
}
