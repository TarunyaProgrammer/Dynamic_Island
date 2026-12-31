import React, { useState, useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import { WaitlistPage } from "./components/Waitlist/WaitlistPage";
import { WelcomePage } from "./components/Welcome/WelcomePage";
import { CompanyPage } from "./components/Company/CompanyPage";

const siteUrl = "https://beacon.tarunya.me";
const routeMetadata: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Beacon for Mac: Free Notch Focus App & Goal Tracker",
    description: "A free, open-source MacBook notch app for goals, habits and focus. Download Beacon on GitHub; personalized builds with extra features start at $10.",
  },
  "/about": {
    title: "About Beacon: Free Open-Source Focus App for Mac",
    description: "Beacon turns the MacBook notch into a quiet focus companion. Learn about the free, open-source app and its local-first approach.",
  },
  "/principles": {
    title: "Beacon Principles: Local-First, Open-Source Mac Software",
    description: "Beacon is built for glanceable focus, local-first data and a free open-source core, with optional personalized features from $10.",
  },
  "/contact": {
    title: "Contact Beacon: Custom Mac App Features from $10",
    description: "Contact the Beacon creator about support or a personalized Mac app build with extra features, starting at $10.",
  },
};

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return window.location.pathname;
    }
    return "/";
  });

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handleLocationChange);
    return () => window.removeEventListener("popstate", handleLocationChange);
  }, []);

  useEffect(() => {
    const route = currentPath.replace(/\/$/, "") || "/";
    const metadata = routeMetadata[route];
    const isWelcomeRoute = route.startsWith("/welcome");
    const title = metadata?.title ?? "Beacon for Mac: Free Notch Focus App & Goal Tracker";
    const description = metadata?.description ?? routeMetadata["/"].description;
    const canonicalPath = metadata ? route : "/";
    const canonicalUrl = `${siteUrl}${canonicalPath === "/" ? "/" : canonicalPath}`;

    document.title = title;
    document.querySelector('meta[name="title"]')?.setAttribute("content", title);
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", isWelcomeRoute ? "noindex, follow" : "index, follow, max-image-preview:large");
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonicalUrl);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", canonicalUrl);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", description);
    document.querySelector('meta[name="twitter:url"]')?.setAttribute("content", canonicalUrl);
  }, [currentPath]);

  const isWelcome = currentPath.startsWith("/welcome");
  const companyPage = currentPath.startsWith("/about") ? "about" : currentPath.startsWith("/contact") ? "contact" : currentPath.startsWith("/principles") ? "principles" : null;

  return (
    <>
      {isWelcome ? <WelcomePage /> : companyPage ? <CompanyPage page={companyPage} /> : <WaitlistPage />}
      <Analytics />
    </>
  );
};
