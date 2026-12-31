import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { WelcomePage } from "../components/Welcome/WelcomePage";

describe("Open-source welcome page", () => {
  it("sends visitors to GitHub and explains the free app", () => {
    render(<WelcomePage />);

    expect(screen.getByRole("heading", { name: /Meet BEACON/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get Beacon on GitHub/i })).toHaveAttribute(
      "href",
      "https://github.com/TarunyaProgrammer/Dynamic_Island/releases/tag/v1.1.0",
    );
    expect(screen.getByText(/Beacon’s core app is free/i)).toBeInTheDocument();
    expect(screen.getByText(/personalized builds with extra features start at \$10/i)).toBeInTheDocument();
  });

  it("shows download, open, and first-goal setup steps", () => {
    render(<WelcomePage />);

    expect(screen.getByText("Install BEACON.")).toBeInTheDocument();
    expect(screen.getByText("Launch BEACON.")).toBeInTheDocument();
    expect(screen.getByText("Choose one goal.")).toBeInTheDocument();
    expect(screen.getByText(/Don't configure everything/i)).toBeInTheDocument();
    expect(screen.getByText("⌘⇧B")).toBeInTheDocument();
  });
});
