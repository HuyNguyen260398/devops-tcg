import { describe, expect, it } from "vitest";
import { readAddress, writeAddress } from "./addresses";

const home = { town: "devops", id: null } as const;
const dns = { town: "devops", id: "dns" } as const;
const cloud = { town: "aws", id: null } as const;
const s3 = { town: "aws", id: "aws/s3" } as const;

describe("reading an address", () => {
  it.each([
    ["/", home],
    ["/b/dns/", dns],
    ["/b/dns", dns],
    ["/aws/", cloud],
    ["/aws", cloud],
    ["/aws/s3/", s3],
    ["/aws/s3", s3],
    ["/b/", home],
    ["/awsome/", home],
    ["/aws/s3/more/", home],
  ])("%s", (path, address) => expect(readAddress(path)).toEqual(address));
});

describe("writing an address", () => {
  it("is the building's, or its city's", () => {
    expect(writeAddress(home, "")).toBe("/");
    expect(writeAddress(dns, "?utm=x")).toBe("/b/dns/");
    expect(writeAddress(s3, "")).toBe("/aws/s3/");
    expect(writeAddress(cloud, "")).toBe("/aws/");
  });

  it("drops what the trial asked for", () =>
    expect(writeAddress(home, "?aws=1")).toBe("/"));

  it("keeps how the city is to be shown, and nothing unknown", () => {
    const search = "?aws=1&fps=1&3d=0&utm=x";
    expect(writeAddress(dns, search)).toBe("/b/dns/?fps=1&3d=0");
    expect(writeAddress(s3, search)).toBe("/aws/s3/?fps=1&3d=0");
  });
});
