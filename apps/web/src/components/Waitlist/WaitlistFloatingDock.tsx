import React from "react";

interface WaitlistFloatingDockProps {
  downloadUrl: string;
}

export const WaitlistFloatingDock: React.FC<WaitlistFloatingDockProps> = ({ downloadUrl }) => {
  return (
    <aside className="beacon-dock-wrapper" aria-label="Free Beacon download">
      <div className="beacon-dock-capsule">
        <div className="beacon-dock-context">
          <div className="beacon-dock-badge">
            <strong>Free · Open source</strong>
          </div>
          <span>Instant Mac Access</span>
        </div>

        <div className="beacon-dock-form">
          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="beacon-dock-submit"
            aria-label="Download free Beacon from GitHub"
          >
            <span>Download</span>
          </a>
        </div>
      </div>
    </aside>
  );
};
