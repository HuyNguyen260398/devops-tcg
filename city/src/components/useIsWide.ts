"use client";

import { useEffect, useState } from "react";

export const WIDE_QUERY = "(min-width: 1024px)";

// null until measured after mount, so the server render and the first client
// render agree; the shell renders no panel until it knows which kind it needs.
export function useIsWide(): boolean | null {
  const [wide, setWide] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const update = () => setWide(query.matches);

    update();
    query.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return wide;
}
