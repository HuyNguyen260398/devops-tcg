import "@/components/useTowns";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TownBuilding } from "@/towns/town";
import { CHECKED } from "./cards";
import cards from "./cards.json";
import { ServiceCard } from "./ServiceCard";
import { forgetTexts } from "./useServiceText";
import { aws } from "./town";

const quarterOf = (url: string) => /cards\/(.*)\.json$/.exec(url)![1];
const answerFor = (url: string) =>
  ({
    ok: true,
    json: async () =>
      Object.fromEntries(
        cards
          .filter(({ id }) => aws.byId(id)!.group.id === quarterOf(url))
          .map((card) => [card.id, card]),
      ),
  }) as Response;
const fetched = vi.fn<(url: string) => Promise<Response>>();

const ways = {
  onChoose: vi.fn(),
  onClose: vi.fn(),
  onPrevious: vi.fn(),
  onNext: vi.fn(),
};
const at = (id: string) => ({
  building: aws.byId(id)!,
  ...aws.around(id),
});
const Card = ({ id }: { readonly id: string }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <ServiceCard
      {...at(id)}
      {...ways}
      expanded={expanded}
      onToggleExpanded={() => setExpanded((open) => !open)}
    />
  );
};
const card = () => screen.getByRole("article");
const settle = () => act(async () => {});
const open = async (id: string) => {
  const view = render(<Card id={id} />);
  await settle();
  return view;
};

beforeEach(() => {
  forgetTexts();
  fetched.mockReset().mockImplementation(async (url) => answerFor(url));
  vi.stubGlobal("fetch", fetched);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("a service's card", () => {
  it("shows the service's logo from the start, beside its name", () => {
    render(<Card id="aws/s3" />);
    const heading = within(card()).getByRole("heading", { name: "S3" });
    const logo = heading.querySelector("img")!;
    expect(logo).toHaveAttribute("src", "/towns/aws/logos/s3.svg");
    // The name beside it says it already.
    expect(logo).toHaveAttribute("alt", "");
    // Its place is kept while it loads.
    expect(logo).toHaveAttribute("width", "40");
    expect(logo).toHaveAttribute("height", "40");
  });

  it("opens at once, and then says what the service is", async () => {
    render(<Card id="aws/s3" />);
    expect(card()).toHaveAccessibleName("S3");
    expect(within(card()).getByRole("heading", { name: "S3" })).toHaveFocus();
    expect(within(card()).getByText("Storage")).toBeInTheDocument();
    expect(within(card()).getByRole("navigation")).toBeInTheDocument();
    await settle();
    const s3 = cards.find(({ id }) => id === "aws/s3")!;
    expect(screen.getByText(s3.definition)).toBeInTheDocument();
    expect(screen.getByText(s3.name)).toBeInTheDocument();
    s3.keywords.forEach((word) =>
      expect(screen.getByText(word)).toBeInTheDocument(),
    );
    expect(screen.queryByText("Components")).toBeNull();
    // Words that come do not take the focus again.
    expect(within(card()).getByRole("heading", { name: "S3" })).toHaveFocus();
  });

  it("has the rest under Read more, with Amazon's own page", async () => {
    await open("aws/s3");
    fireEvent.click(screen.getByRole("button", { name: "Read more" }));
    const s3 = cards.find(({ id }) => id === "aws/s3")!;
    s3.components.forEach(({ description }) =>
      expect(screen.getByText(description)).toBeInTheDocument(),
    );
    const steps = screen.getAllByRole("listitem").slice(-4);
    s3.howItWorks.forEach(({ title, description }, i) => {
      expect(steps[i]).toHaveTextContent(title);
      expect(steps[i]).toHaveTextContent(description);
    });
    const link = screen.getByRole("link", { name: "Amazon’s page for S3" });
    expect(link).toHaveAttribute("href", s3.url);
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("says when a service is not simply available", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 28) });
    const view = await open("aws/cloud9");
    expect(card()).toHaveTextContent("No longer open to new customers.");
    view.rerender(<Card id="aws/infrastructure-composer" />);
    await settle();
    expect(card()).toHaveTextContent("Ended on December 7, 2026.");
    view.rerender(<Card id="aws/aws-greenlight" />);
    await settle();
    expect(card()).toHaveTextContent("In preview.");
    view.rerender(<Card id="aws/s3" />);
    await settle();
    expect(card()).not.toHaveTextContent(/No longer|End|In preview/);
  });

  it("says when its quarter has not been checked yet", async () => {
    const { rerender } = await open("aws/s3");
    const line = "Not yet checked against Amazon’s pages.";
    expect(card()).toHaveTextContent(line);
    (CHECKED as Set<string>).add("storage");
    try {
      rerender(<Card id="aws/ebs" />);
      await settle();
      expect(card()).not.toHaveTextContent(line);
    } finally {
      (CHECKED as Set<string>).delete("storage");
    }
  });
});

describe("fetching a card's text", () => {
  const { definition } = cards.find(({ id }) => id === "aws/ebs")!;

  it("fetches a quarter once, and goes round it without a wait", async () => {
    const { rerender } = await open("aws/s3");
    rerender(<Card id="aws/ebs" />);
    expect(screen.getByText(definition)).toBeInTheDocument();
    await settle();
    expect(fetched.mock.calls).toEqual([["/towns/aws/cards/storage.json"]]);
  });

  it("never shows another service's text", async () => {
    let late = () => {};
    fetched.mockImplementationOnce(
      (url) => new Promise((resolve) => (late = () => resolve(answerFor(url)))),
    );
    const { rerender } = await open("aws/s3");
    rerender(<Card id="aws/lambda" />);
    await settle();
    late();
    await settle();
    const lambda = cards.find(({ id }) => id === "aws/lambda")!;
    expect(screen.getByText(lambda.definition)).toBeInTheDocument();
    expect(card()).not.toHaveTextContent("Simple Storage Service");
  });

  it("says when it does not come, and tries again", async () => {
    fetched.mockResolvedValueOnce({ ok: false, status: 503 } as Response);
    await open("aws/ebs");
    expect(card()).toHaveTextContent("This card’s text could not load.");
    fireEvent.click(
      within(card()).getAllByRole("button", { name: /→|Next/ })[0],
    );
    expect(ways.onNext).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await settle();
    expect(screen.getByText(definition)).toBeInTheDocument();
    expect(card()).not.toHaveTextContent("could not load");
    // The button is gone, and the focus with it would be lost.
    expect(within(card()).getByRole("heading", { name: "EBS" })).toHaveFocus();
  });

  it("holds the place of what is coming", () => {
    render(<Card id="aws/s3" />);
    expect(card().querySelector(".card-waiting")).not.toBeNull();
    expect((aws.byId("aws/s3") as TownBuilding).group.id).toBe("storage");
  });
});
