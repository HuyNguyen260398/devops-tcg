"use client";

import { useState } from "react";
import type { HowItWorksStep } from "@devops/concepts";

interface HowItWorksStepperProps {
  readonly steps: readonly (HowItWorksStep & { readonly title?: string })[];
}

// Every step stays on screen as a numbered list, so nothing is hidden behind
// the buttons; Back and Next walk a highlight through it, one step at a time.
export function HowItWorksStepper({ steps }: HowItWorksStepperProps) {
  const [current, setCurrent] = useState(0);
  const last = steps.length - 1;

  return (
    <div>
      <ol className="space-y-2">
        {steps.map((step, index) => (
          <li
            key={step.step}
            className="step grid grid-cols-[1.75rem_1fr] items-start gap-2.5 rounded-xl border-chunky px-2.5 py-2"
            data-current={index === current ? "" : undefined}
            aria-current={index === current ? "step" : undefined}
          >
            <span
              aria-hidden="true"
              className="step-number flex h-7 w-7 items-center justify-center rounded-lg border-chunky border-outline text-xs font-bold"
            >
              {step.step}
            </span>
            <span className="text-sm leading-5">
              {step.title ? <b className="block">{step.title}</b> : null}
              {step.description}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          className="sticker-button"
          onClick={() => setCurrent((index) => Math.max(0, index - 1))}
          disabled={current === 0}
        >
          Back
        </button>
        <p className="text-xs text-ink-soft" aria-live="polite">
          Step {current + 1} of {steps.length}
        </p>
        <button
          type="button"
          className="sticker-button"
          onClick={() => setCurrent((index) => Math.min(last, index + 1))}
          disabled={current === last}
        >
          Next step
        </button>
      </div>
    </div>
  );
}
