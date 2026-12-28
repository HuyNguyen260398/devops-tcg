import "@/components/useTowns";
import { describe, expect, it } from "vitest";
import cards from "./cards.json";
import { searchServices, type Keywords } from "./ServiceDirectory";
import { QUARTERS } from "./services";

const names = (query: string, keywords?: Keywords) =>
  searchServices(query, keywords).flatMap(({ services }) =>
    services.map(({ name }) => name),
  );

describe("searching the services", () => {
  it("lists every quarter in walking order until something is typed", () => {
    expect(searchServices("  ").map(({ quarter }) => quarter)).toEqual(
      QUARTERS,
    );
    expect(names("")).toHaveLength(282);
  });

  it("puts the best match first, and its quarter", () => {
    expect(names("s3")[0]).toBe("S3");
    expect(names("LAMBDA")[0]).toBe("Lambda");
  });

  it("finds by quarter too, and by every word typed", () => {
    expect(names("iot core")).toContain("IoT Core");
    expect(names("storage")).toContain("S3");
    expect(names("s3 nonsense")).toEqual([]);
  });

  it("finds by keyword, after the names that match", () => {
    const keywords = Object.fromEntries(
      cards.map(({ id, keywords }) => [id, keywords]),
    );
    expect(names("queue")).not.toContain("SQS");
    expect(names("queue", keywords)).toContain("SQS");
    expect(names("s3", keywords)[0]).toBe("S3");
    expect(names("", keywords)).toHaveLength(282);
  });
});
