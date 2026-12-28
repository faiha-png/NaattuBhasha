"use client";

import React from "react";

interface SceneHeaderProps {
  /** 1-indexed active dash (1..4) for Screens 3–6 */
  step: 1 | 2 | 3 | 4;
  onBack: () => void;
}

/**
 * Screens 3–6 header per screen-contents.md:
 * Back (left), 4 conversation progress dashes (centre). No labels on the right.
 */
export function SceneHeader({ step, onBack }: SceneHeaderProps) {
  return (
    <header className="grid grid-cols-3 items-center w-full">
      <div className="flex justify-start">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-1.5 rounded-full border border-ink bg-transparent font-body text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
        >
          Back
        </button>
      </div>

      <div
        className="flex items-center justify-center gap-2"
        aria-label={`Step ${step} of 4`}
      >
        {[1, 2, 3, 4].map((dash) => (
          <span
            key={dash}
            className={`h-1.5 w-7 sm:w-9 rounded-full transition-colors duration-150 ${
              dash <= step ? "bg-ink" : "bg-perforated-line"
            }`}
          />
        ))}
      </div>

      <div aria-hidden="true" />
    </header>
  );
}
