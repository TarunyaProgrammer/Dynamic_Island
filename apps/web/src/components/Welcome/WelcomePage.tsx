import React from "react";
import "../../styles/welcome.css";
import { appReleaseUrl } from "../../constants/links";

export const WelcomePage: React.FC = () => {
  const handleGoHome = (event: React.MouseEvent) => {
    event.preventDefault();
    window.history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <div className="welcome-page-root">
      <a className="welcome-skip-link" href="#welcome-content">Skip to welcome content</a>
      <div className="welcome-shell">
        <nav className="welcome-navbar" aria-label="Welcome navigation">
          <a href="/" onClick={handleGoHome} className="welcome-nav-brand"><img src="/logo.png" alt="Beacon" /> <span>BEACON</span></a>
          <a href="/" onClick={handleGoHome}>Product overview</a>
        </nav>

        <main id="welcome-content">
          <section className="welcome-hero" aria-labelledby="welcome-title">
            <div className="welcome-hero-copy">
              <p className="welcome-kicker">Free · Open source · macOS</p>
              <h1 id="welcome-title"><span>Meet</span>{" "}<strong>BEACON.</strong></h1>
              <p>Your work just got a quieter place to live. Download the app and source directly from GitHub.</p>
              <div className="welcome-hero-actions">
                <a href={appReleaseUrl} target="_blank" rel="noopener noreferrer" className="welcome-primary-action">Get Beacon on GitHub</a>
                <a href="mailto:tarunya.programmer@gmail.com?subject=Beacon%20custom%20features" className="welcome-secondary-action">Ask about custom features · from $10</a>
              </div>
            </div>
            <aside className="welcome-license-dock" aria-labelledby="license-title">
              <div className="welcome-license-dock-title"><p>Open source</p><h2 id="license-title">Free to use.</h2></div>
              <p>Beacon’s core app is free. Optional personalized builds with extra features start at $10.</p>
              <a href="mailto:tarunya.programmer@gmail.com?subject=Beacon%20custom%20features" className="welcome-primary-action">Discuss a custom build</a>
            </aside>
          </section>

          <section className="welcome-start-section" aria-labelledby="start-title">
            <header><h2 id="start-title">From download to deep work in minutes.</h2></header>
            <div className="welcome-start-grid">
              <article><span>Download</span><h3>Install BEACON.</h3><p>Move it to Applications, then open it once.</p></article>
              <article><span>Open</span><h3>Launch BEACON.</h3><p>Follow the setup steps included with the app.</p></article>
              <article><span>Begin</span><h3>Choose one goal.</h3><p>Give today one thing to make progress on.</p></article>
            </div>
          </section>

          <section className="welcome-first-success" aria-labelledby="first-success-title">
            <div className="welcome-first-success-copy">
              <h2 id="first-success-title">Don't configure everything. Start with one thing.</h2>
              <p>BEACON works best when you do not try to set up your entire life on day one. Start with one thing that matters today.</p>
              <p className="welcome-setup-note">A single completed action is enough to make the workspace feel like yours.</p>
            </div>
            <ol className="welcome-success-path"><li>Create a goal</li><li>Choose the next action</li><li>Start focus</li><li>Mark it done</li></ol>
          </section>

          <section className="welcome-philosophy" aria-labelledby="philosophy-title">
            <div><h2 id="philosophy-title">Don't break flow. Just glance.</h2><p>BEACON keeps your progress close without asking you to constantly manage it.</p></div>
            <div className="welcome-surface-rail"><span><strong>Notch</strong>Glance</span><span><strong>Menu bar</strong>Update</span><span><strong>Workspace</strong>Review</span></div>
          </section>

          <section className="welcome-community" aria-labelledby="community-title">
            <h2 id="community-title">You're early. Build with us.</h2>
            <p>BEACON is being built alongside the people who use it. Your feedback will help shape what comes next.</p>
            <div><a href="https://x.com/tarunyakesh" target="_blank" rel="noopener noreferrer" className="welcome-secondary-action">Follow the build</a><a href="mailto:tarunya.programmer@gmail.com" className="welcome-secondary-action">Contact support</a></div>
          </section>

          <section className="welcome-try-section" aria-labelledby="try-title">
            <header><h2 id="try-title">Three things worth trying.</h2></header>
            <div className="welcome-try-grid">
              <article><kbd>⌘⇧B</kbd><h3>Open BEACON anywhere.</h3><p>Use the Command Engine from any app.</p></article>
              <article><kbd>Hover the notch</kbd><h3>Check your momentum at a glance.</h3><p>See what matters without leaving your work.</p></article>
              <article><kbd>+10</kbd><h3>Update progress quickly.</h3><p>Keep moving without opening the workspace.</p></article>
            </div>
          </section>
        </main>

        <footer className="welcome-ending" aria-labelledby="welcome-ending-title">
          <div className="welcome-ending-inner">
            <p className="welcome-ending-kicker">BEACON is ready.</p>
            <h2 id="welcome-ending-title">Make one thing move.</h2>
            <p>You already made the important call. Now give today one clear action and keep it in sight.</p>
            <div className="welcome-ending-actions"><a href="/" onClick={handleGoHome} className="welcome-primary-action">Back to BEACON</a><a href="mailto:tarunya.programmer@gmail.com" className="welcome-secondary-action">Questions? Contact support</a></div>
            <div className="welcome-ending-signature"><img src="/logo.png" alt="" width="32" height="32" /><span>Beacon for macOS</span><span>Free and open source.</span></div>
          </div>
        </footer>
      </div>
    </div>
  );
};
