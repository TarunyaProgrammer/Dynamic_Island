import React, { useEffect, useState } from "react";

interface WaitlistNavbarProps {
  downloadUrl: string;
}

export const WaitlistNavbar: React.FC<WaitlistNavbarProps> = ({ downloadUrl }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className={`beacon-navbar${menuOpen ? " is-menu-open" : ""}`} aria-label="Main Navigation">
      <a href="#" className="beacon-nav-logo">
        <img
          src="/logo.png"
          alt="Beacon Logo"
          className="beacon-logo-img"
        />
        <span className="beacon-logo-text">BEACON</span>
      </a>

      <ul className="beacon-nav-links">
        <li>
          <a href="#surfaces" onClick={closeMenu}>SURFACES</a>
        </li>
        <li>
          <a href="#models" onClick={closeMenu}>PROGRESS MODELS</a>
        </li>
        <li>
          <a href="#engineering" onClick={closeMenu}>ENGINEERING</a>
        </li>
        <li>
          <a href="/about" onClick={closeMenu}>ABOUT</a>
        </li>
        <li>
          <a href="/contact" onClick={closeMenu}>CONTACT</a>
        </li>
        <li>
          <a href="https://x.com/tarunyakesh" target="_blank" rel="noopener noreferrer" onClick={closeMenu}>
            @TARUNYAKESH
          </a>
        </li>
      </ul>

      <div className="beacon-nav-actions">
        <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className="beacon-nav-cta">DOWNLOAD FREE</a>
        <button
          className="beacon-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="beacon-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="menu-notch" aria-hidden="true"><i /><i /><i /></span>
        </button>
      </div>

      <div className="beacon-mobile-menu" id="beacon-mobile-menu" aria-hidden={!menuOpen}>
        <p className="beacon-menu-label">BEACON / INDEX</p>
        <a href="#surfaces" onClick={closeMenu}><span>01</span> Surfaces <b>↗</b></a>
        <a href="#models" onClick={closeMenu}><span>02</span> Progress models <b>↗</b></a>
        <a href="#engineering" onClick={closeMenu}><span>03</span> Engineering <b>↗</b></a>
        <div className="beacon-menu-footer">
          <a href="/about" onClick={closeMenu}>About Beacon</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
          <a href={downloadUrl} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>Get the app <span>↗</span></a>
        </div>
      </div>
    </nav>
  );
};
