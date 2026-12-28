"use client";

import React, { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LoadingOverlay } from "./StatusOverlay";
import type {
  MockErrorState,
  MockMicState,
  MockOverlayState,
  MockRecallOutcome,
  MockTicketOutcome,
} from "@/lib/types";

/**
 * Dev-only mock state tester. Never rendered in production builds.
 */
export function DevMockControls() {
  const {
    scene,
    mockFlags,
    setMockFlags,
    resetMockFlags,
    clearPocket,
  } = useApp();
  const [open, setOpen] = useState(false);

  if (process.env.NODE_ENV !== "development") return null;

  return (
    <>
      <LoadingOverlay
        state={mockFlags.overlayState}
        characterName={scene?.characterName}
      />

      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
        {open && (
          <div className="w-72 max-h-[75dvh] overflow-y-auto rounded-2xl border-2 border-ink bg-white shadow-[0_6px_24px_rgba(26,25,24,0.16)] p-4 flex flex-col gap-3 text-body-sm">
            <div className="flex items-center justify-between border-b border-perforated-line pb-2">
              <span className="font-mono font-semibold text-xs uppercase tracking-wide text-ink">
                Mock Controls (dev only)
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close mock controls"
                className="p-1 rounded-full hover:bg-soft-sand cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-muted-ink">Recall check outcome</span>
              <select
                value={mockFlags.recallOutcome}
                onChange={(e) =>
                  setMockFlags((f) => ({
                    ...f,
                    recallOutcome: e.target.value as MockRecallOutcome,
                  }))
                }
                className="rounded-lg border border-ticket-border bg-soft-sand px-2 py-1.5 text-ink"
              >
                <option value="all-heard">6a. All words heard</option>
                <option value="missed">6b. Words missed</option>
                <option value="silent">Silent (not counted)</option>
                <option value="fourth-fail">6c. Fourth failed try</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-muted-ink">Ticket outcome</span>
              <select
                value={mockFlags.ticketOutcome}
                onChange={(e) =>
                  setMockFlags((f) => ({
                    ...f,
                    ticketOutcome: e.target.value as MockTicketOutcome,
                  }))
                }
                className="rounded-lg border border-ticket-border bg-soft-sand px-2 py-1.5 text-ink"
              >
                <option value="goal-met">7a. Goal met (Ticket stub)</option>
                <option value="goal-not-met">7b. Goal not met</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-muted-ink">Mic state</span>
              <select
                value={mockFlags.micState}
                onChange={(e) =>
                  setMockFlags((f) => ({
                    ...f,
                    micState: e.target.value as MockMicState,
                  }))
                }
                className="rounded-lg border border-ticket-border bg-soft-sand px-2 py-1.5 text-ink"
              >
                <option value="ready">Ready</option>
                <option value="ask-permission">Before permission</option>
                <option value="denied">Denied</option>
                <option value="unsupported">Unsupported</option>
                <option value="silent">Silent</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-muted-ink">Loading overlay</span>
              <select
                value={mockFlags.overlayState}
                onChange={(e) =>
                  setMockFlags((f) => ({
                    ...f,
                    overlayState: e.target.value as MockOverlayState,
                  }))
                }
                className="rounded-lg border border-ticket-border bg-soft-sand px-2 py-1.5 text-ink"
              >
                <option value="none">None</option>
                <option value="starting">Starting up…</option>
                <option value="making-scene">Setting the scene…</option>
                <option value="thinking">Character thinking…</option>
                <option value="translating">Finding the words…</option>
                <option value="checking">Listening back…</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-muted-ink">Error state</span>
              <select
                value={mockFlags.errorState}
                onChange={(e) =>
                  setMockFlags((f) => ({
                    ...f,
                    errorState: e.target.value as MockErrorState,
                  }))
                }
                className="rounded-lg border border-ticket-border bg-soft-sand px-2 py-1.5 text-ink"
              >
                <option value="none">None</option>
                <option value="offline">Offline</option>
                <option value="server">Server / AI</option>
                <option value="slow">Slow</option>
                <option value="audio-failed">Audio failed</option>
                <option value="translation-failed">Translation failed</option>
                <option value="rate-limit">Rate limit / no credits</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={mockFlags.audioLoading}
                onChange={(e) =>
                  setMockFlags((f) => ({
                    ...f,
                    audioLoading: e.target.checked,
                  }))
                }
                className="rounded border-ink"
              />
              <span className="text-ink">Audio button loading</span>
            </label>

            <div className="flex items-center gap-2 pt-2 border-t border-perforated-line">
              <button
                type="button"
                onClick={resetMockFlags}
                className="flex-1 px-3 py-1.5 rounded-full border border-ink bg-white hover:bg-warm-yellow text-ink cursor-pointer"
              >
                Reset flags
              </button>
              <button
                type="button"
                onClick={clearPocket}
                className="flex-1 px-3 py-1.5 rounded-full border border-maroon text-maroon bg-white hover:bg-soft-sand cursor-pointer"
              >
                Clear Pocket
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-ink/40 bg-white/90 shadow-[0_2px_10px_rgba(26,25,24,0.08)] font-mono text-xs text-ink/80 hover:bg-warm-yellow hover:border-ink transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Mock</span>
        </button>
      </div>
    </>
  );
}
