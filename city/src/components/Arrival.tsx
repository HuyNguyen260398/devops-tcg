import type { ReactNode } from "react";

// The second city's name, for a page that opens on it before any of its code
// is here. A test holds it to AWS_NAME.
export const ARRIVING_IN = "Cloud City";

// Covers the map of a page that opens on the second city until that is there,
// so nobody sees the first one go by. It shows what the page has to say
// meanwhile, and stays if the city does not come. How that goes is said first,
// in sight on a phone.
export function Arrival({
  children,
  stuck,
  onRetry,
  onLeave,
  home,
}: {
  readonly children: ReactNode;
  readonly stuck: boolean;
  readonly onRetry: () => void;
  readonly onLeave: () => void;
  // The first city's name.
  readonly home: string;
}) {
  return (
    <div className="arrival absolute inset-0 overflow-y-auto p-4">
      <div className="panel-surface mx-auto max-w-xl space-y-4 rounded-2xl border-chunky border-outline bg-paper-raised p-5 shadow-sticker">
        <p role="status" className="text-sm font-bold">
          {stuck
            ? `${ARRIVING_IN} could not load. Check your connection and try again.`
            : `${ARRIVING_IN} is loading…`}
        </p>
        {stuck ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="sticker-button" onClick={onRetry}>
              Try again
            </button>
            <button type="button" className="sticker-button" onClick={onLeave}>
              Go to {home}
            </button>
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}
