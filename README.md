# Météo — React + Three.js

Application météo repensée en React avec une scène 3D (react-three-fiber) qui réagit à la météo réelle : soleil animé par ciel clair, nuages qui dérivent, pluie ou neige qui tombent selon les conditions du moment.

## Sources de données (gratuites, sans clé API)
- Météo : [Open-Meteo](https://open-meteo.com) — température actuelle, prévisions horaires (7h) et journalières (7j), code météo WMO
- Ville : [BigDataCloud reverse-geocoding](https://www.bigdatacloud.com/geocoding-apis/free-reverse-geocode-to-city-api) — nom de la ville à partir des coordonnées

Aucune clé API à configurer : les deux services sont utilisables directement en front, sans compte ni quota bloquant pour un usage personnel/portfolio.

## Lancer le projet

```bash
npm install
npm run dev
```

Puis ouvrir l'URL indiquée (http://localhost:5173 par défaut).

Le navigateur demandera l'autorisation de géolocalisation : c'est nécessaire, l'app ne fonctionne qu'avec une position (aucun champ de recherche de ville pour l'instant).

## Build de production

```bash
npm run build
npm run preview
```

## Structure

```
src/
  App.jsx                   -> assemble scène 3D + carte météo + prévisions
  App.css                   -> palettes de couleurs par condition météo
  hooks/useWeather.js        -> géolocalisation + appels API + mise en forme des données
  utils/weatherCodes.js      -> traduction des codes météo WMO (icône, libellé FR, catégorie)
  components/
    WeatherScene.jsx         -> scène three.js (soleil, nuages, pluie, neige)
    WeatherCard.jsx           -> température, icône, ville
    HourlyForecast.jsx        -> 7 prochaines heures
    DailyForecast.jsx         -> 7 prochains jours
```

## Pistes d'évolution
- Recherche de ville manuelle (en plus de la géolocalisation)
- Toggle °C / °F
- Ombres et post-processing sur la scène 3D (bloom sur le soleil, brouillard volumétrique)
- Mode nuit (ciel étoilé) selon l'heure locale
