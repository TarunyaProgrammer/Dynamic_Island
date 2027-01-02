import React from "react";

interface WaitlistHeroProps {
  downloadUrl: string;
  repositoryUrl: string;
}

export const WaitlistHero: React.FC<WaitlistHeroProps> = ({ downloadUrl, repositoryUrl }) => {
  return (
    <section id="hardware" className="beacon-hero-section">
      {/* Background Cinematic Studio Image Layer */}
      <div className="hero-cinematic-bg-wrapper">
        <img
          src="/assets/beacon-cinematic-bg.jpg"
          alt="MacBook Pro with Beacon Native Dynamic Island"
          className="hero-cinematic-bg-img"
          width="1376"
          height="768"
        />
        <div className="hero-cinematic-vignette"></div>
      </div>

      {/* Atmospheric Anamorphic Light Accents */}
      <div className="cinematic-edge-light-left"></div>
      <div className="cinematic-anamorphic-flare"></div>

      <div className="beacon-hero-grid">
        {/* Left Column: Bold Titles, Telemetry & Action Button */}
        <div className="beacon-hero-text-col">
          <div className="cinematic-eyebrow-pill">
            <span>OFFICIAL DISTRIBUTION RELEASE · MAC FOCUS OVERLAY</span>
          </div>

          <h1 className="beacon-hero-headline">
            <span className="headline-lead">Make the notch earn its place.</span>{" "}
            <span className="headline-brand">Don't break flow. Just glance.</span>
          </h1>

          <p className="beacon-hero-subhead">
            Beacon is a free, open-source macOS companion that keeps goals, streaks, focus sessions and
            momentum one glance away. Download the app from GitHub; request a personalized build when you need more.
          </p>

          <div className="beacon-stats-cluster">
            <div className="beacon-stat-block">
              <div className="beacon-stat-num">LOCAL</div>
              <div className="beacon-stat-lbl">FIRST BY DEFAULT</div>
            </div>
            <div className="beacon-stat-sep"></div>
            <div className="beacon-stat-block">
              <div className="beacon-stat-num">0.1%</div>
              <div className="beacon-stat-lbl">IDLE CPU</div>
            </div>
            <div className="beacon-stat-sep"></div>
            <div className="beacon-stat-block">
              <div className="beacon-stat-num">$0</div>
              <div className="beacon-stat-lbl">OPEN SOURCE · FREE</div>
            </div>
          </div>

          <div className="beacon-hero-actions-row">
            <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className="beacon-hero-cta group" aria-label="Download free Beacon app from GitHub">
              <span>DOWNLOAD FREE</span>
              <div className="cta-nested-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <polyline points="19 12 12 19 5 12" />
                </svg>
              </div>
            </a>

            <a
              href={repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-secondary-action"
            >
              Browse source & releases on GitHub
            </a>
          </div>
        </div>

        {/* Right Column: Visual Spatial Anchor */}
        <div className="beacon-hero-empty-right-anchor"></div>
      </div>
    </section>
  );
};
