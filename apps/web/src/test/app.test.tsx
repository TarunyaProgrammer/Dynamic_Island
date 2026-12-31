import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { App } from "../App";

vi.mock("@vercel/analytics/react", () => ({
  Analytics: () => <div data-testid="vercel-analytics" />,
}));

describe("Root app routing and metadata", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    document.head.innerHTML = `
      <title>Beacon</title>
      <meta name="title" content="Beacon" />
      <meta name="description" content="Beacon" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href="https://beacon.tarunya.me/" />
      <meta property="og:title" content="Beacon" />
      <meta property="og:description" content="Beacon" />
      <meta property="og:url" content="https://beacon.tarunya.me/" />
      <meta name="twitter:title" content="Beacon" />
      <meta name="twitter:description" content="Beacon" />
      <meta name="twitter:url" content="https://beacon.tarunya.me/" />
    `;
  });

  it("renders the free distribution page with home metadata", () => {
    render(<App />);

    expect(screen.getByTestId("vercel-analytics")).toBeInTheDocument();
    expect(screen.getByText(/Make the notch/i)).toBeInTheDocument();
    expect(document.title).toMatch(/Free Notch Focus App/i);
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute("href", "https://beacon.tarunya.me/");
  });

  it("renders the open-source welcome page without license activation", () => {
    window.history.pushState({}, "", "/welcome");
    render(<App />);

    expect(screen.getByTestId("vercel-analytics")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Meet BEACON/i })).toBeInTheDocument();
    expect(screen.getByText(/personalized builds with extra features start at \$10/i)).toBeInTheDocument();
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
  });
});
