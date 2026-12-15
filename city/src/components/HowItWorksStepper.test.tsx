import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HowItWorksStepper } from "./HowItWorksStepper";

const steps = [
  { step: 1, description: "Ask." },
  { step: 2, description: "Look it up." },
  { step: 3, description: "Answer." },
];

const current = () =>
  screen
    .getAllByRole("listitem")
    .findIndex((item) => item.getAttribute("aria-current") === "step");

describe("how-it-works stepper", () => {
  it("lists every step and starts on the first", () => {
    render(<HowItWorksStepper steps={steps} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(current()).toBe(0);
    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
  });

  it("walks forward and stops at the last step", () => {
    render(<HowItWorksStepper steps={steps} />);
    const next = screen.getByRole("button", { name: "Next step" });

    fireEvent.click(next);
    fireEvent.click(next);
    expect(current()).toBe(2);
    expect(next).toBeDisabled();

    fireEvent.click(next);
    expect(current()).toBe(2);
  });

  it("walks back to the start", () => {
    render(<HowItWorksStepper steps={steps} />);

    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(current()).toBe(0);
    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
  });
});
