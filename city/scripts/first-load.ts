// The scripts a built page asks for before it does anything else.
export const firstScripts = (html: string): string[] => [
  ...new Set(
    [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(([, src]) => src),
  ),
];
