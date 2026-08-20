// Codes météo WMO renvoyés par l'API Open-Meteo
// https://open-meteo.com/en/docs -> WMO Weather interpretation codes
const TABLE = {
  0: ["Ciel dégagé", "☀️", "clear"],
  1: ["Peu nuageux", "🌤️", "clear"],
  2: ["Partiellement nuageux", "⛅", "cloudy"],
  3: ["Couvert", "☁️", "cloudy"],
  45: ["Brouillard", "🌫️", "fog"],
  48: ["Brouillard givrant", "🌫️", "fog"],
  51: ["Bruine légère", "🌦️", "rain"],
  53: ["Bruine", "🌦️", "rain"],
  55: ["Bruine forte", "🌦️", "rain"],
  56: ["Bruine verglaçante", "🌧️", "rain"],
  57: ["Bruine verglaçante forte", "🌧️", "rain"],
  61: ["Pluie légère", "🌧️", "rain"],
  63: ["Pluie", "🌧️", "rain"],
  65: ["Pluie forte", "🌧️", "rain"],
  66: ["Pluie verglaçante", "🌧️", "rain"],
  67: ["Pluie verglaçante forte", "🌧️", "rain"],
  71: ["Neige légère", "🌨️", "snow"],
  73: ["Neige", "🌨️", "snow"],
  75: ["Neige forte", "🌨️", "snow"],
  77: ["Grains de neige", "🌨️", "snow"],
  80: ["Averses légères", "🌦️", "rain"],
  81: ["Averses", "🌦️", "rain"],
  82: ["Averses violentes", "⛈️", "storm"],
  85: ["Averses de neige", "🌨️", "snow"],
  86: ["Averses de neige fortes", "🌨️", "snow"],
  95: ["Orage", "⛈️", "storm"],
  96: ["Orage avec grêle", "⛈️", "storm"],
  99: ["Orage violent avec grêle", "⛈️", "storm"],
};

// category ∈ { clear, cloudy, rain, snow, storm, fog } — pilote à la fois
// le fond CSS et la scène 3D
export function getWeatherInfo(code) {
  const [label, icon, category] = TABLE[code] ?? [
    "Conditions inconnues",
    "🌡️",
    "clear",
  ];
  return { label, icon, category };
}
