import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CityShell } from "./CityShell";

// The way to the second city itself does not load.
vi.mock("@/towns/aws/gate", () => {
  throw new Error("offline");
});

const FAILED =
  "Cloud City could not load. Check your connection and try again.";

beforeEach(() => {
  window.history.replaceState(null, "", "/aws/s3/");
});
afterEach(() => {
  window.history.replaceState(null, "", "/");
});

it("keeps the page's words, and offers the first city, when nothing of the second loads", async () => {
  render(<CityShell arrival={{ id: "aws/s3", preview: <p>What S3 is.</p> }} />);
  // A connection that hangs never fails, so the way out is there from the start.
  expect(
    screen.getByRole("link", { name: "Go to DevOps City" }),
  ).toHaveAttribute("href", "/");
  expect(screen.getByText("Cloud City is loading…")).toBeInTheDocument();
  expect(await screen.findByText(FAILED)).toBeInTheDocument();
  // Before the text, which is longer than a phone.
  expect(
    screen
      .getByText(FAILED)
      .compareDocumentPosition(screen.getByText("What S3 is.")),
  ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

  screen.getByRole("button", { name: "Try again" }).focus();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  // The button has gone, and the focus is on what is said now.
  expect(screen.getByText("Cloud City is loading…")).toHaveFocus();
  expect(await screen.findByText(FAILED)).toBeInTheDocument();

  await act(async () => {
    fireEvent.click(screen.getByRole("link", { name: "Go to DevOps City" }));
  });
  expect(screen.queryByText("What S3 is.")).toBeNull();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "DevOps City",
  );
  expect(document.querySelector(".city-view")).not.toHaveAttribute("inert");
  expect(window.location.pathname + window.location.search).toBe("/");

  // Back to the service, whose words are all there is of it.
  window.history.replaceState(null, "", "/aws/s3/");
  fireEvent.popState(window);
  expect(screen.getByText("What S3 is.")).toBeInTheDocument();
  expect(screen.getByText(FAILED)).toBeInTheDocument();
});

it("says nothing on a plain visit when the way there does not load", async () => {
  window.history.replaceState(null, "", "/");
  render(<CityShell />);
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await vi.dynamicImportSettled();
  });
  expect(screen.queryByText(/could not load|is loading/)).toBeNull();
  expect(screen.queryByRole("button", { name: /^Go to/ })).toBeNull();
  expect(document.querySelectorAll("[data-building]")).toHaveLength(99);
});
