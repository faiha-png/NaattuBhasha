"use client";

import React from "react";
import { MicOff, VolumeX } from "lucide-react";
import type { MockMicState } from "@/lib/types";

interface MicPromptProps {
  state: Exclude<MockMicState, "ready">;
  onAllow?: () => void;
  onNotNow?: () => void;
  onCheckAgain?: () => void;
  onRetrySilent?: () => void;
}

export function MicPrompt({
  state,
  onAllow,
  onNotNow,
  onCheckAgain,
  onRetrySilent,
}: MicPromptProps) {
  if (state === "ask-permission") {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-6 flex flex-col items-center text-center gap-4">
        <p className="font-body text-body-lg text-ink">
          We need your mic to hear your reply.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onAllow}
            className="px-6 py-2.5 rounded-full border-2 border-ink bg-warm-yellow font-body font-semibold text-body-md text-ink hover:bg-white transition-colors duration-120 cursor-pointer"
          >
            Allow mic
          </button>
          <button
            type="button"
            onClick={onNotNow}
            className="px-5 py-2.5 rounded-full border border-ink bg-transparent font-body text-body-md text-ink hover:bg-soft-sand transition-colors duration-120 cursor-pointer"
          >
            Not now
          </button>
        </div>
      </div>
    );
  }

  if (state === "denied") {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-6 flex flex-col items-center text-center gap-4">
        <MicOff className="w-7 h-7 text-maroon" aria-hidden="true" />
        <p className="font-body text-body-md text-ink">
          Your mic is blocked. Turn it on in your browser’s site settings.
        </p>
        <button
          type="button"
          onClick={onCheckAgain}
          className="px-6 py-2.5 rounded-full border-2 border-ink bg-white font-body font-semibold text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
        >
          Check again
        </button>
      </div>
    );
  }

  if (state === "unsupported") {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-6 flex flex-col items-center text-center gap-3">
        <MicOff className="w-7 h-7 text-maroon" aria-hidden="true" />
        <p className="font-body text-body-md text-ink">
          We can’t record here. Try Chrome or Safari.
        </p>
      </div>
    );
  }

  // state === "silent" (not counted as a try)
  return (
    <div className="w-full max-w-md rounded-2xl bg-warm-yellow/80 px-5 py-4 flex flex-col items-center text-center gap-3">
      <div className="inline-flex items-center gap-2 text-ink">
        <VolumeX className="w-5 h-5" aria-hidden="true" />
        <span className="font-body font-medium text-body-md">
          Didn’t catch that. Try again.
        </span>
      </div>
      {onRetrySilent && (
        <button
          type="button"
          onClick={onRetrySilent}
          className="px-5 py-1.5 rounded-full border border-ink bg-white font-body text-body-sm text-ink hover:bg-soft-sand transition-colors duration-120 cursor-pointer"
        >
          Tap to speak
        </button>
      )}
    </div>
  );
}
