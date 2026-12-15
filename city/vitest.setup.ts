import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom ships no matchMedia. The stub answers `(min-width: Npx)` from
// `window.innerWidth`, so a test changes layout by setting the width, and
// every other query (reduced motion included) stays unmatched.
if (typeof window !== "undefined" && !window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string): MediaQueryList => {
      const minWidth = /\(min-width:\s*(\d+)px\)/.exec(query);

      return {
        media: query,
        get matches() {
          return minWidth !== null && window.innerWidth >= Number(minWidth[1]);
        },
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      } as MediaQueryList;
    },
  });
}

afterEach(cleanup);
