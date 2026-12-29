"use client";

import React from "react";
import type { Phrase } from "@/lib/types";
import { AudioButton } from "./AudioButton";

interface PhraseCardProps {
  phrase: Phrase;
  expanded: boolean;
  onToggle: () => void;
  tone?: "default" | "tricky";
  showAudio?: boolean;
  audioLoading?: boolean;
  audioFailed?: boolean;
}

export function PhraseCard({
  phrase,
  expanded,
  onToggle,
  tone = "default",
  showAudio = false,
  audioLoading = false,
  audioFailed = false,
}: PhraseCardProps) {
  const isTricky = tone === "tricky";

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      className={`text-left rounded-2xl p-4 sm:p-5 flex flex-col transition-colors duration-120 cursor-pointer ${
        expanded
          ? "border-2 border-ink bg-warm-yellow"
          : "bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] hover:bg-warm-yellow border-2 border-transparent"
      }`}
    >
      <div className="w-full flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="font-display text-title-lg text-ink break-words">
            {phrase.malayalam}
          </span>
          <span
            className={`font-body text-body-md ${
              isTricky && !expanded ? "text-maroon" : "text-muted-ink"
            }`}
          >
            {phrase.meaning}
          </span>
        </div>

        {showAudio && (
          <AudioButton
            variant="icon"
            text={phrase.script ?? phrase.malayalam}
            loading={audioLoading}
            failed={audioFailed}
            iconColorClass={isTricky ? "text-maroon" : "text-forest-green"}
            label={`Play ${phrase.malayalam}`}
          />
        )}
      </div>

      {expanded && phrase.chunks.length > 0 && (
        <div className="w-full border-t border-ink/15 pt-4 mt-4 flex flex-col gap-2">
          <span className="font-body text-body-sm text-ink">Word-by-word</span>
          <div className="flex flex-wrap gap-2">
            {phrase.chunks.map((chunk, i) => (
              <div
                key={`${chunk.word}-${i}`}
                className="rounded-xl bg-white/75 px-3 py-1.5 flex flex-col"
              >
                <span className="font-display text-title-md text-ink leading-tight">
                  {chunk.word}
                </span>
                <span className="font-body text-body-sm text-muted-ink leading-tight">
                  {chunk.meaning}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
