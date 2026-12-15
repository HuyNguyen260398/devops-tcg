import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("home page", () => {
  it("names the city", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "DevOps City" }),
    ).toBeInTheDocument();
  });

  it("opens on the map", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("application", { name: "DevOps City map" }),
    ).toBeInTheDocument();
  });
});
