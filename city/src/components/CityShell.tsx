"use client";

import { useCallback, useState } from "react";
import { WORLD_BOUNDS } from "@/lib/world";
import { CityMap } from "./CityMap";
import { useCamera } from "./useCamera";

interface CityShellProps {
  readonly initialSelectedId?: string | null;
}

// The page: a top bar over the map. Phase 2 adds the panel, the directory and
// search around it.
export function CityShell({ initialSelectedId = null }: CityShellProps) {
  const controls = useCamera(WORLD_BOUNDS);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId,
  );

  const select = useCallback((id: string) => setSelectedId(id), []);

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b-chunky border-outline bg-paper-raised px-4 py-2">
        <h1 className="text-lg font-bold">DevOps City</h1>
      </header>
      <main className="relative min-h-0 flex-1">
        <CityMap
          controls={controls}
          selectedId={selectedId}
          onSelect={select}
        />
      </main>
    </div>
  );
}
