import { conceptCards } from "@devops/concepts";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BuildingPage, {
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from "./page";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

describe("building page", () => {
  it("builds one page per concept and no others", () => {
    expect(generateStaticParams()).toEqual(
      conceptCards.map((card) => ({ id: card.id })),
    );
    expect(dynamicParams).toBe(false);
  });

  it("titles and describes the page after its concept", () => {
    const dns = conceptCards.find((card) => card.id === "dns");
    const metadata = generateMetadata({ params: { id: "dns" } });

    expect(metadata.title).toBe("DNS · DevOps City");
    expect(metadata.description).toBe(dns?.definition);
    expect(metadata.alternates?.canonical).toBe("/b/dns/");
  });

  it("describes nothing for an unknown id", () => {
    expect(generateMetadata({ params: { id: "nope" } })).toEqual({});
  });

  it("opens the city on its building", async () => {
    Object.assign(window, { innerWidth: 1440, innerHeight: 900 });
    render(<BuildingPage params={{ id: "dns" }} />);

    expect(
      await screen.findByRole("article", { name: "DNS" }),
    ).toBeInTheDocument();
  });

  it("is not found for an unknown id", () => {
    expect(() => render(<BuildingPage params={{ id: "nope" }} />)).toThrow(
      "NEXT_NOT_FOUND",
    );
  });
});
