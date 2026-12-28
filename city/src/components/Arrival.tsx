import { useRef, type ReactNode } from "react";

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
  const status = useRef<HTMLParagraphElement>(null);
  return (
    <div className="arrival absolute inset-0 overflow-y-auto p-4">
      <div className="panel-surface mx-auto max-w-xl space-y-4 rounded-2xl border-chunky border-outline bg-paper-raised p-5 shadow-sticker">
        <p
          ref={status}
          role="status"
          tabIndex={-1}
          className="text-sm font-bold"
        >
          {stuck
            ? `${ARRIVING_IN} could not load. Check your connection and try again.`
            : `${ARRIVING_IN} is loading…`}
        </p>
        <div className="flex flex-wrap gap-2">
          {stuck ? (
            <button
              type="button"
              className="sticker-button"
              onClick={() => {
                // This button is about to go.
                status.current?.focus();
                onRetry();
              }}
            >
              Try again
            </button>
          ) : null}
          {/* A link, so it works before any script has come. */}
          <a
            href="/?aws=1"
            className="sticker-button"
            onClick={(event) => {
              event.preventDefault();
              onLeave();
            }}
          >
            Go to {home}
          </a>
        </div>
        {children}
      </div>
    </div>
  );
}
