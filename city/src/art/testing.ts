// Test helpers for building art, shared by every district's tests.

// Every colour in art is a theme token. A fill or stroke may be a var(),
// "none" or currentColor, whether set as an attribute or in a style, and
// a --fill custom property must name a token too.
const ALLOWED = /^(var\(--[a-z0-9-]+\)|none|currentColor)$/;

export const colourViolations = (root: Element): string[] => {
  const found: string[] = [];

  for (const element of root.querySelectorAll("*")) {
    const el = element as SVGElement;
    for (const attr of ["fill", "stroke"]) {
      const value = el.getAttribute(attr);
      if (value !== null && !ALLOWED.test(value))
        found.push(`${attr}=${value}`);
    }
    for (const prop of ["fill", "stroke", "--fill"]) {
      const value = el.style?.getPropertyValue(prop);
      if (value && !ALLOWED.test(value)) found.push(`${prop}: ${value}`);
    }
  }

  return found;
};
