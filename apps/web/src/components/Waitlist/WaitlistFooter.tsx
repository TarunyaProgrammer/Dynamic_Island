import React from "react";

interface WaitlistFooterProps {
  downloadUrl: string;
}

export const WaitlistFooter: React.FC<WaitlistFooterProps> = ({ downloadUrl }) => {
  return (
    <footer className="whoop-footer-root">
      <div className="footer-compact">
        {/* Col 1: Brand & Creator Attribution */}
        <div className="footer-brand-col">
          <a href="#hardware" className="footer-brand">
            <img src="/logo.png" alt="Beacon" />
            <span>BEACON</span>
          </a>
          <p className="footer-mission">
            The intentional dynamic island & companion workspace for macOS.
          </p>
          <div className="footer-creator-line">
            <span>Crafted by</span>
            <a
              href="https://x.com/tarunyakesh"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-creator-link"
            >
              Tarunya Kesharwani
              <span className="footer-handle">(@tarunyakesh) ↗</span>
            </a>
          </div>
        </div>

        {/* Col 2: Navigation & Build in Public */}
        <nav aria-label="Footer navigation" className="footer-links">
          <div className="footer-col-header">PRODUCT</div>
          <a href="#surfaces">Five surfaces</a>
          <a href="#models">Progress models</a>
          <a href="#engineering">Local-first engineering</a>
          <a href="/about">About Beacon</a>
          <a href="/principles">Product principles</a>
          <a href="/contact">Contact</a>
          <a href="https://x.com/tarunyakesh" target="_blank" rel="noopener noreferrer">
            Building in public on X ↗
          </a>
        </nav>

        {/* Col 3: Free download & custom builds */}
        <div className="footer-action">
          <div className="footer-col-header">FREE DOWNLOAD</div>
          <p>Get the open-source macOS app directly from GitHub. No waitlist or license required.</p>
          <div className="footer-student-callout">
            <span className="footer-student-label">Want custom features?</span>
            <a
              href="mailto:tarunya.programmer@gmail.com?subject=Beacon%20custom%20features"
              className="footer-student-link"
            >
              Add custom features from $10 ↗
            </a>
          </div>
          <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className="footer-reserve-btn">Download Beacon</a>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="footer-bottom-left">
          <span>© {new Date().getFullYear()} Beacon. All rights reserved.</span>
          <span className="footer-bottom-sep">·</span>
          <span>
            Crafted by{" "}
            <a
              href="https://x.com/tarunyakesh"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-bottom-creator"
            >
              Tarunya Kesharwani
            </a>
          </span>
        </div>
        <div className="footer-bottom-right">
          <span>Local-first SQLite · 0.1% CPU · Universal macOS</span>
        </div>
      </div>
    </footer>
  );
};
