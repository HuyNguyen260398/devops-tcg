import { describe, expect, it } from "vitest";
import cards from "./cards.json";
import { CHECKED, noteFor, type ServiceText } from "./cards";
import { QUARTERS } from "./services";

const texts = cards as readonly ServiceText[];
const nameOf = (slug: string) =>
  texts.find(({ id }) => id === `aws/${slug}`)!.name;

describe("the service cards", () => {
  it("cover every service, in walking order", () => {
    expect(texts.map(({ id }) => id)).toEqual(
      QUARTERS.flatMap(({ services }) => services.map(({ id }) => id)),
    );
  });

  // The same reading budget as DevOps City's cards.
  it.each(texts.map((text) => [text.id, text] as const))(
    "%s is complete and short",
    (_, { definition, keywords, components, howItWorks, url }) => {
      expect(definition.length).toBeGreaterThan(0);
      expect(definition.length).toBeLessThanOrEqual(200);
      expect(keywords.filter(Boolean)).toHaveLength(5);
      expect([5, 6]).toContain(components.length);
      components.forEach(({ name, description }) => {
        expect(name.length).toBeGreaterThan(0);
        expect(name.length).toBeLessThanOrEqual(40);
        expect(description.length).toBeGreaterThan(0);
        expect(description.length).toBeLessThanOrEqual(130);
      });
      expect(howItWorks.map(({ step }) => step)).toEqual([1, 2, 3, 4]);
      howItWorks.forEach(({ title, description }) => {
        expect(title.length * description.length).toBeGreaterThan(0);
        expect(title.length + description.length).toBeLessThanOrEqual(150);
      });
      const all = [
        definition,
        ...components.flatMap(({ name, description }) => [name, description]),
        ...howItWorks.flatMap(({ title, description }) => [title, description]),
      ].join("");
      expect(all.length).toBeLessThanOrEqual(960);
      expect(url).toMatch(
        /^https:\/\/(docs\.aws\.amazon\.com|aws\.amazon\.com|repost\.aws|aws\.github\.io|kiro\.dev)\//,
      );
    },
  );

  it("know the full names behind the short ones", () => {
    expect(nameOf("s3")).toMatch(/^Amazon Simple Storage Service/);
    expect(nameOf("ec2")).toMatch(/^Amazon Elastic Compute Cloud/);
    expect(nameOf("iam")).toMatch(/^AWS Identity and Access Management/);
    expect(nameOf("sqs")).toMatch(/^Amazon Simple Queue Service/);
    expect(nameOf("vpc")).toMatch(/^Amazon Virtual Private Cloud/);
  });

  it("know which services are in preview or have an end date", () => {
    const ending = texts.filter(({ status }) => status === "ending");
    expect(ending).toHaveLength(9);
    ending.forEach(({ ends }) => expect(ends).toMatch(/^20\d\d-\d\d-\d\d$/));
    expect(texts.filter(({ status }) => status === "preview")).toHaveLength(2);
    expect(texts.filter(({ ends }) => ends)).toHaveLength(9);
  });

  // They began as quiz cards, with the answer blanked out.
  it("hide no word from the reader", () => {
    texts.forEach((text) => expect(JSON.stringify(text)).not.toMatch(/__/));
  });

  it("have been checked in the first fourteen quarters, 230 cards", () => {
    const checked = QUARTERS.filter(({ id }) => CHECKED.has(id));
    expect(checked.map(({ title }) => title)).toEqual([
      "Security, identity and compliance",
      "Management and governance",
      "Cloud financial management",
      "Developer tools",
      "Application integration",
      "Containers",
      "Compute",
      "Storage",
      "Databases",
      "Networking and content delivery",
      "Analytics",
      "Machine learning and AI",
      "Front-end web and mobile",
      "Business applications",
    ]);
    expect(CHECKED.size).toBe(checked.length);
    expect(checked.flatMap(({ services }) => services)).toHaveLength(230);
  });
});

describe("what a card says of a service that is not simply available", () => {
  const today = new Date(2026, 11, 7, 23, 30);
  const tomorrow = new Date(2026, 11, 8, 0, 30);

  it("says nothing of any other", () => {
    expect(noteFor({ closed: false }, today)).toBeUndefined();
  });

  it("says when it is closed or in preview", () => {
    expect(noteFor({ closed: true }, today)).toBe(
      "No longer open to new customers.",
    );
    expect(noteFor({ closed: false, status: "preview" }, today)).toBe(
      "In preview.",
    );
  });

  it("says both when it is closed and has an end date", () => {
    expect(
      noteFor({ closed: true, status: "ending", ends: "2027-07-24" }, today),
    ).toBe("No longer open to new customers. Ends on July 24, 2027.");
  });

  it("says when it ends, and once it has ended", () => {
    const service = {
      closed: false,
      status: "ending",
      ends: "2026-12-07",
    } as const;
    expect(noteFor(service, today)).toBe("Ends on December 7, 2026.");
    expect(noteFor(service, tomorrow)).toBe("Ended on December 7, 2026.");
    expect(noteFor({ ...service, ends: "2027-03-31" }, today)).toBe(
      "Ends on March 31, 2027.",
    );
  });
});
