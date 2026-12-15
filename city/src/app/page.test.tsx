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

  it("counts the concepts from the shared data", () => {
    render(<HomePage />);

    expect(screen.getByText(/49 DevOps concepts/)).toBeInTheDocument();
  });
});
