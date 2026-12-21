import { describe, expect, it } from "vitest";
import { kerbPath, pavingPath } from "./roadShapes";

const count = (d: string, command: string) => d.split(command).length - 1;

describe("pavingPath", () => {
  it("joins a row of tiles into one shape", () => {
    const d = pavingPath([
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 2, row: 0 },
    ]);
    expect(count(d, "M")).toBe(1);
  });

  it("starts a new shape at a gap or a new row", () => {
    const d = pavingPath([
      { col: 0, row: 0 },
      { col: 2, row: 0 },
      { col: 0, row: 1 },
    ]);
    expect(count(d, "M")).toBe(3);
  });

  it("is empty for no tiles", () => {
    expect(pavingPath([])).toBe("");
  });
});

describe("kerbPath", () => {
  it("outlines a lone tile on all four sides", () => {
    expect(count(kerbPath([{ col: 0, row: 0 }]), "M")).toBe(4);
  });

  it("leaves out the edge two tiles share", () => {
    const d = kerbPath([
      { col: 0, row: 0 },
      { col: 1, row: 0 },
    ]);
    expect(count(d, "M")).toBe(6);
  });

  it("draws no kerb against a tile counted as paving", () => {
    const d = kerbPath([{ col: 0, row: 0 }], new Set(["1,0"]));
    expect(count(d, "M")).toBe(3);
  });
});
