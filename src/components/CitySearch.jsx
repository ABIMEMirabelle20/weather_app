import { useEffect, useRef, useState } from "react";

// API de géocodage Open-Meteo : gratuite, sans clé
export default function CitySearch({ onSelect }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    timeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            query
          )}&count=5&language=fr&format=json`
        );
        const data = await res.json();
        setResults(data.results || []);
        setOpen(true);
      } catch (err) {
        console.error("Erreur recherche ville :", err);
      }
    }, 350);

    return () => clearTimeout(timeoutRef.current);
  }, [query]);

  function handleSelect(place) {
    const label = [place.name, place.admin1, place.country]
      .filter(Boolean)
      .slice(0, 2)
      .join(", ");
    onSelect(place.latitude, place.longitude, label);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  return (
    <div className="city-search">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length && setOpen(true)}
        placeholder="Rechercher une ville…"
        className="city-search__input"
      />

      {open && results.length > 0 && (
        <ul className="city-search__results">
          {results.map((place) => (
            <li key={place.id}>
              <button type="button" onClick={() => handleSelect(place)}>
                {place.name}
                <span className="city-search__meta">
                  {[place.admin1, place.country].filter(Boolean).join(", ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
