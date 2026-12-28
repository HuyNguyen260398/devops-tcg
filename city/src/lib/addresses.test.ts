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
  it("is what it always was for a visitor without the second city", () => {
    expect(writeAddress(home, false, "?3d=0")).toBe("/");
    expect(writeAddress(dns, false, "?utm=x")).toBe("/b/dns/");
  });

  it("keeps the second city through a refresh", () => {
    expect(writeAddress(home, true, "?aws=1")).toBe("/?aws=1");
    expect(writeAddress(dns, true, "?aws=1")).toBe("/b/dns/?aws=1");
    // From /aws/s3/, which needs no such word.
    expect(writeAddress(dns, true, "")).toBe("/b/dns/?aws=1");
    expect(writeAddress(s3, true, "?aws=1")).toBe("/aws/s3/");
    expect(writeAddress(cloud, true, "?aws=1")).toBe("/aws/");
  });

  it("keeps what else was asked of the trial, and nothing unknown", () => {
    const search = "?aws=1&fps=1&3d=0&utm=x";
    expect(writeAddress(dns, true, search)).toBe("/b/dns/?aws=1&fps=1&3d=0");
    expect(writeAddress(s3, true, search)).toBe("/aws/s3/?fps=1&3d=0");
  });
});
