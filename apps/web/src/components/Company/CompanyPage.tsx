import React from "react";
import "../../styles/company.css";

type CompanyPageKind = "about" | "contact" | "principles";

interface CompanyPageProps {
  page: CompanyPageKind;
}

const pageContent = {
  about: {
    eyebrow: "About Beacon",
    title: "Why Beacon.",
    body: "Beacon turns the notch into a quiet focus companion, so your goals stay close without becoming another workspace to manage.",
    image: "/assets/context-preservation-macbook.webp",
    width: 1672,
    height: 941,
    imageAlt: "A MacBook on an obsidian desk with Beacon illuminating the notch",
  },
  principles: {
    eyebrow: "Product principles",
    title: "Built on restraint.",
    body: "Beacon is designed to be present when you need a glance, then disappear so you can return to the work in front of you.",
    image: "/assets/macbook-spirit-mockup.jpg",
    width: 1920,
    height: 1080,
    imageAlt: "Beacon companion experience on a MacBook",
  },
  contact: {
    eyebrow: "Contact",
    title: "Talk to Beacon.",
    body: "Use the channel that fits your question. Your message goes directly to the person building the product.",
    image: "/assets/beacon-spirit-contact-v1.webp",
    width: 1254,
    height: 1254,
    imageAlt: "Beacon Spirit welcoming feedback and contact",
  },
} as const;

const companyLinks = [
  { href: "/about", label: "About" },
  { href: "/principles", label: "Principles" },
  { href: "/contact", label: "Contact" },
];

const contactDetails = {
  email: "tarunya.programmer@gmail.com",
  x: "https://x.com/tarunyakesh",
  linkedin: "https://www.linkedin.com/in/tarunyakesharwani/",
  github: "https://github.com/TarunyaProgrammer",
} as const;

const AboutContent = () => (
  <>
    <section className="company-proof" aria-label="Beacon commitments">
      <article><strong>Local by default.</strong><p>Your goals live on your Mac, not in a browser tab.</p></article>
      <article><strong>Free and open source.</strong><p>Download the app and inspect the code on GitHub at no cost.</p></article>
      <article><strong>Made for macOS.</strong><p>Designed around the hardware surface you already use all day.</p></article>
    </section>
    <section className="company-founder" aria-labelledby="founder-title">
      <p className="company-label">Independent by design</p>
      <h2 id="founder-title">A focused product from a focused builder.</h2>
      <p>Beacon is created by Tarunya Kesharwani, with a simple point of view: productivity software should respect your attention, your battery, and your ownership.</p>
      <a href="https://x.com/tarunyakesh" target="_blank" rel="noopener noreferrer">Follow the build on X</a>
    </section>
  </>
);

const PrinciplesContent = () => (
  <section className="company-principles" aria-label="Beacon principles">
    <article><span>Data stays local</span><h2>Keep data close.</h2><p>Beacon stores its working state locally with SQLite. Your progress stays on your Mac.</p></article>
    <article><span>Attention is earned</span><h2>Earn attention.</h2><p>The notch is a glanceable surface, not another inbox competing for your focus.</p></article>
    <article><span>Open source by default</span><h2>Keep the core free.</h2><p>Beacon is free to download and use. Personalized features are optional and scoped to your needs.</p></article>
  </section>
);

const ContactContent = () => (
  <section className="company-contact-options" aria-label="Contact options">
    <a href={`mailto:${contactDetails.email}?subject=Beacon%20support`}><span>Email</span><strong>Write to Beacon</strong><p>{contactDetails.email}</p></a>
    <a href={contactDetails.x} target="_blank" rel="noopener noreferrer"><span>X</span><strong>@tarunyakesh</strong><p>Product notes, releases, and the work in progress.</p></a>
    <a href={contactDetails.linkedin} target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><strong>Tarunya Kesharwani</strong><p>Connect professionally and follow the wider work.</p></a>
    <a href={contactDetails.github} target="_blank" rel="noopener noreferrer"><span>GitHub</span><strong>TarunyaProgrammer</strong><p>Explore the code behind Beacon.</p></a>
  </section>
);

const ContactSpirit = () => (
  <figure className="company-spirit-figure">
    <span className="company-spirit-orbit company-spirit-orbit-one" aria-hidden="true" />
    <span className="company-spirit-orbit company-spirit-orbit-two" aria-hidden="true" />
    <img src="/assets/beacon-spirit-contact-v1.webp" alt="Beacon Spirit welcoming feedback and contact" width="1254" height="1254" fetchPriority="high" />
  </figure>
);

export const CompanyPage: React.FC<CompanyPageProps> = ({ page }) => {
  const content = pageContent[page];

  return (
    <div className="company-page-root">
      <a className="company-skip-link" href="#company-content">Skip to content</a>
      <header className="company-header">
        <a href="/" className="company-brand"><img src="/logo.png" alt="Beacon" width="32" height="32" /><span>BEACON</span></a>
        <nav aria-label="Company navigation">
          {companyLinks.map((link) => <a key={link.href} href={link.href} aria-current={link.href === `/${page}` ? "page" : undefined}>{link.label}</a>)}
        </nav>
        <a className="company-get-beacon" href="/">Get Beacon</a>
      </header>

      <main id="company-content">
        <section className="company-hero" aria-labelledby="company-title">
          <div className="company-hero-copy">
            <p>{content.eyebrow}</p>
            <h1 id="company-title">{content.title}</h1>
            <p>{content.body}</p>
            {page === "contact" ? <a className="company-primary-action" href={`mailto:${contactDetails.email}?subject=Beacon%20support`}>Email Beacon</a> : <a className="company-primary-action" href="/#surfaces">Explore Beacon</a>}
          </div>
          {page === "contact" ? <ContactSpirit /> : <figure><img src={content.image} alt={content.imageAlt} width={content.width} height={content.height} fetchPriority="high" /></figure>}
        </section>
        {page === "about" && <AboutContent />}
        {page === "principles" && <PrinciplesContent />}
        {page === "contact" && <ContactContent />}
        <section className="company-custom-offer" aria-labelledby="company-custom-offer-title">
          <div>
            <p className="company-label">Optional personalization</p>
            <h2 id="company-custom-offer-title">Custom Beacon builds from $10.</h2>
            <p>The open-source app is free. Add features shaped around your workflow with a personalized build starting at $10.</p>
          </div>
          <a href={`mailto:${contactDetails.email}?subject=Personalize%20Beacon`}>Request a personalized build <span aria-hidden="true">↗</span></a>
        </section>
      </main>

      <footer className="company-footer">
        <span>Beacon for macOS</span>
        <span>Built by Tarunya Kesharwani</span>
        <a href={`mailto:${contactDetails.email}?subject=Personalize%20Beacon`}>Custom features from $10</a>
        <a href="/">Back to Beacon</a>
      </footer>
    </div>
  );
};
