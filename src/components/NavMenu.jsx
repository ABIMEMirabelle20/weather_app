import { useState } from "react";

const LINKS = [
  { href: "#briefing", label: "Aujourd'hui" },
  { href: "#activities", label: "Activités" },
  { href: "#outfit", label: "Tenue" },
  { href: "#benin-map", label: "Carte du Bénin" },
];

export default function NavMenu({ unit, onUnitChange, onLocateMe }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="nav">
      <div className="topbar">
        <h1 className="brand">Weather Companion</h1>

        <div className="nav__actions">
          <button
            type="button"
            className="nav__icon-btn"
            onClick={onLocateMe}
            title="Utiliser ma position précise"
            aria-label="Utiliser ma position précise"
          >
            📍
          </button>

          <div className="unit-toggle">
            <button
              type="button"
              className={unit === "C" ? "is-active" : ""}
              onClick={() => onUnitChange("C")}
            >
              °C
            </button>
            <button
              type="button"
              className={unit === "F" ? "is-active" : ""}
              onClick={() => onUnitChange("F")}
            >
              °F
            </button>
          </div>

          <button
            type="button"
            className={`nav__burger ${open ? "is-open" : ""}`}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {open && (
        <nav className="nav__drawer">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
