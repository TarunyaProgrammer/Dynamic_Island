import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { WaitlistPage } from "../components/Waitlist/WaitlistPage";

const releaseUrl = "https://github.com/TarunyaProgrammer/Dynamic_Island/releases/tag/v1.1.0";
const repositoryUrl = "https://github.com/TarunyaProgrammer/Dynamic_Island";

describe("Free Beacon distribution page", () => {
  it("states that Beacon is free and open source", () => {
    render(<WaitlistPage />);

    expect(screen.getByText(/BEACON IS FREE & OPEN SOURCE/i)).toBeInTheDocument();
    expect(screen.getByText(/free, open-source macOS companion/i)).toBeInTheDocument();
    expect(screen.getByText(/Beacon is free\. Make it yours\./i)).toBeInTheDocument();
  });

  it("links download actions directly to the v1.1.0 release", () => {
    render(<WaitlistPage />);

    const downloadLinks = screen.getAllByRole("link", { name: /download/i });
    expect(downloadLinks.length).toBeGreaterThanOrEqual(4);
    for (const link of downloadLinks) {
      expect(link).toHaveAttribute("href", releaseUrl);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });

  it("keeps the source link pointed at the app repository", () => {
    render(<WaitlistPage />);

    expect(screen.getByRole("link", { name: /Browse source & releases on GitHub/i })).toHaveAttribute("href", repositoryUrl);
  });

  it("clearly offers personalized builds with extra features from $10", () => {
    render(<WaitlistPage />);

    expect(screen.getByText(/Personalize Beacon/i)).toBeInTheDocument();
    expect(screen.getByText("$10")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Request your personalized app/i })).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:tarunya.programmer@gmail.com"),
    );
  });

  it("presents the five surfaces and six progress models", () => {
    render(<WaitlistPage />);

    expect(screen.getByText("Five surfaces. One state.")).toBeInTheDocument();
    expect(screen.getByText("Command Engine")).toBeInTheDocument();
    expect(screen.getByText("Spirit")).toBeInTheDocument();
    expect(screen.getByText("Not every goal should be tracked the same way.")).toBeInTheDocument();
    expect(screen.getByText("Avoidance")).toBeInTheDocument();
  });
});
