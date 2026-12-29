import { describe, expect, it } from "vitest";
import { CHECKED } from "./cards";
import { kindOf, OWN } from "./kinds";
import { QUARTERS } from "./services";

describe("the quarters with buildings of their own", () => {
  it("are the checked ones, with each of their services once", () => {
    expect(new Set(Object.keys(OWN))).toEqual(CHECKED);
    const own = QUARTERS.filter(({ id }) => id in OWN);
    expect(own).toHaveLength(6);
    own.forEach(({ id, services }) =>
      expect(OWN[id].flat().sort(), id).toEqual(
        services.map((service) => service.id.slice("aws/".length)).sort(),
      ),
    );
  });

  it("have one landmark each, and use every kind", () => {
    expect(
      Object.values(OWN)
        .map(([landmark]) => landmark.join())
        .sort(),
    ).toEqual(["ec2", "eks", "iam", "rds", "s3", "vpc"]);
    Object.values(OWN)
      .flat()
      .forEach((services) => expect(services.length).toBeGreaterThan(0));
  });

  it("say so of nobody else's services", () => {
    expect(kindOf("compute", "aws/ec2")).toBe(0);
    expect(kindOf("compute", "aws/lambda")).toBe(2);
    expect(kindOf("analytics", "aws/athena")).toBeUndefined();
  });
});
