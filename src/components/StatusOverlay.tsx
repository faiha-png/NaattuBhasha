"use client";

import React from "react";
import Link from "next/link";
import { WifiOff, AlertCircle, Clock } from "lucide-react";
import type { MockErrorState, MockOverlayState } from "@/lib/types";

interface LoadingOverlayProps {
  state: MockOverlayState;
  characterName?: string;
}

export function LoadingOverlay({
  state,
  characterName = "Rajan Chettan",
}: LoadingOverlayProps) {
  if (state === "none") return null;

  const labels: Record<Exclude<MockOverlayState, "none">, string> = {
    starting: "Starting up…",
    "making-scene": "Setting the scene…",
    thinking: `${characterName} is thinking…`,
    translating: "Finding the words…",
    checking: "Listening back…",
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-paper/85 backdrop-blur-[2px] flex items-center justify-center p-5"
      role="status"
      aria-live="polite"
    >
      <div className="rounded-2xl border-2 border-ink bg-white shadow-[0_6px_24px_rgba(26,25,24,0.12)] px-8 py-6 flex flex-col items-center gap-3 text-center max-w-xs w-full">
        <div className="flex items-center gap-1.5 h-6" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-ink animate-bounce [animation-delay:-0.2s]" />
          <span className="w-2.5 h-2.5 rounded-full bg-warm-yellow border border-ink animate-bounce [animation-delay:-0.1s]" />
          <span className="w-2.5 h-2.5 rounded-full bg-forest-green animate-bounce" />
        </div>
        <p className="font-display text-headline-md text-ink">
          {labels[state]}
        </p>
      </div>
    </div>
  );
}

interface ErrorBannerProps {
  error: MockErrorState;
  onRetry?: () => void;
  onKeepWaiting?: () => void;
}

export function ErrorBanner({
  error,
  onRetry,
  onKeepWaiting,
}: ErrorBannerProps) {
  if (error === "none" || error === "audio-failed" || error === "translation-failed") {
    return null;
  }

  return (
    <div
      className="w-full rounded-2xl border-2 border-maroon bg-white shadow-[0_2px_12px_rgba(26,25,24,0.08)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      role="alert"
    >
      <div className="flex items-start gap-3">
        {error === "offline" && (
          <WifiOff className="w-5 h-5 text-maroon shrink-0 mt-0.5" aria-hidden="true" />
        )}
        {error === "slow" && (
          <Clock className="w-5 h-5 text-muted-blue shrink-0 mt-0.5" aria-hidden="true" />
        )}
        {(error === "server" || error === "rate-limit") && (
          <AlertCircle className="w-5 h-5 text-maroon shrink-0 mt-0.5" aria-hidden="true" />
        )}

        <p className="font-body text-body-md text-ink">
          {error === "offline" && "You’re offline. Check your connection."}
          {error === "server" && "Chettan got distracted."}
          {error === "slow" && "Still thinking…"}
          {error === "rate-limit" &&
            "The street’s too busy. Come back in a bit."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {error === "slow" && onKeepWaiting && (
          <button
            type="button"
            onClick={onKeepWaiting}
            className="px-4 py-1.5 rounded-full border border-ink bg-transparent font-body text-body-sm text-ink hover:bg-soft-sand transition-colors cursor-pointer"
          >
            Keep waiting
          </button>
        )}
        {(error === "offline" || error === "server" || error === "slow") &&
          onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-1.5 rounded-full border-2 border-ink bg-warm-yellow font-body font-semibold text-body-sm text-ink hover:bg-white transition-colors cursor-pointer"
            >
              Retry
            </button>
          )}
        {error === "server" && (
          <Link
            href="/"
            className="px-4 py-1.5 rounded-full border border-ink bg-transparent font-body text-body-sm text-ink hover:bg-soft-sand transition-colors"
          >
            Back home
          </Link>
        )}
      </div>
    </div>
  );
}
