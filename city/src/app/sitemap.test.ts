import { conceptCards } from "@devops/concepts";
import { describe, expect, it } from "vitest";
import { generateMetadata, generateStaticParams } from "@/app/aws/[id]/page";
import robots from "./robots";
import sitemap from "./sitemap";

const SITE = "https://city.nghuy.link";

describe("what search engines are told", () => {
  it("is every page they may list, once, and no other", () => {
    const listed = generateStaticParams().filter(
      (params) => generateMetadata({ params }).robots === undefined,
    );
    expect(listed.length).toBeGreaterThan(100);

    expect(sitemap().map(({ url }) => url)).toEqual([
      `${SITE}/`,
      ...conceptCards.map(({ id }) => `${SITE}/b/${id}/`),
      `${SITE}/aws/`,
      ...listed.map(({ id }) => `${SITE}/aws/${id}/`),
    ]);
  });

  it("names no date, since nobody keeps one", () => {
    expect(sitemap().every((page) => Object.keys(page).length === 1)).toBe(
      true,
    );
  });

  it("is that they may read everything, and where the list is", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${SITE}/sitemap.xml`,
    });
  });
});
