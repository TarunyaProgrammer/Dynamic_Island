import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { CompanyPage } from "../components/Company/CompanyPage";

describe("Company pages", () => {
  it("presents Beacon's company story and product commitments", () => {
    render(<CompanyPage page="about" />);

    expect(screen.getByRole("heading", { name: /Why Beacon/i })).toBeInTheDocument();
    expect(screen.getByText(/Local by default/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Tarunya Kesharwani/i).length).toBeGreaterThan(0);
  });

  it("offers direct product contact routes", () => {
    render(<CompanyPage page="contact" />);

    expect(screen.getByRole("heading", { name: /Talk to Beacon/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Email Beacon/i })).toHaveAttribute("href", expect.stringContaining("tarunya.programmer@gmail.com"));
    expect(screen.getByRole("link", { name: /@tarunyakesh/i })).toHaveAttribute("href", "https://x.com/tarunyakesh");
    expect(screen.getByRole("link", { name: /Tarunya Kesharwani/i })).toHaveAttribute("href", "https://www.linkedin.com/in/tarunyakesharwani/");
    expect(screen.getByRole("link", { name: /TarunyaProgrammer/i })).toHaveAttribute("href", "https://github.com/TarunyaProgrammer");
    expect(screen.getByAltText(/Beacon Spirit welcoming feedback and contact/i)).toHaveAttribute("src", "/assets/beacon-spirit-contact-v1.webp");
    expect(screen.queryByAltText(/Beacon Command Engine shown on a MacBook/i)).not.toBeInTheDocument();
  });

  it("states the product principles and highlights paid personalization", () => {
    render(<CompanyPage page="principles" />);

    expect(screen.getByText(/Keep data close/i)).toBeInTheDocument();
    expect(screen.getByText(/Earn attention/i)).toBeInTheDocument();
    expect(screen.getByText(/Keep the core free/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Custom Beacon builds from \$10/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Request a personalized build/i })).toHaveAttribute(
      "href",
      expect.stringContaining("Personalize%20Beacon"),
    );
  });
});
