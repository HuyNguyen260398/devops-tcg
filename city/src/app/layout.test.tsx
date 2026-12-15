import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import RootLayout, { metadata, viewport } from "./layout";

describe("root layout", () => {
  it("names the site and its home", () => {
    expect(metadata.title).toBe("DevOps City");
    expect(metadata.metadataBase?.href).toBe("https://devops-city.nghuy.link/");
  });

  it("keeps pinch zoom available", () => {
    expect(viewport).not.toHaveProperty("maximumScale");
    expect(viewport).not.toHaveProperty("userScalable");
  });

  it("wraps the page in an English document", () => {
    const tree = RootLayout({ children: <p>inside</p> });

    expect(isValidElement(tree)).toBe(true);
    expect(tree.props.lang).toBe("en");
  });
});
