"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PhraseCard } from "@/components/PhraseCard";
import { useApp } from "@/context/AppContext";

function PocketContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pocket, shuffleScene, mockFlags } = useApp();

  const initialTab =
    searchParams.get("tab") === "tricky" ? "tricky" : "learnt";
  const [activeTab, setActiveTab] = useState<"learnt" | "tricky">(initialTab);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "tricky" || t === "learnt") {
      setActiveTab(t);
    }
  }, [searchParams]);

  const items = activeTab === "learnt" ? pocket.learnt : pocket.tricky;

  const handleStepOutside = () => {
    shuffleScene();
    router.push("/briefing");
  };

  return (
    <div className="min-h-dvh max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col justify-between gap-8 sm:gap-10">
      {/* Top Nav */}
      <header className="flex items-center justify-between">
        <Link
          href="/"
          className="px-4 py-1.5 rounded-full border border-ink bg-transparent font-body text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120"
        >
          Back
        </Link>
        <div aria-hidden="true" />
      </header>

      {/* Main Content */}
      <main className="max-w-4xl w-full mx-auto flex flex-col gap-6 mb-auto">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
          Pocket
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Pocket phrase lists"
            className="grid grid-cols-2 gap-2 w-full sm:max-w-md"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "learnt"}
              onClick={() => {
                setActiveTab("learnt");
                setExpandedId(null);
              }}
              className={`py-2.5 px-4 rounded-full font-body text-body-md text-ink transition-colors duration-120 cursor-pointer ${
                activeTab === "learnt"
                  ? "border-2 border-ink bg-warm-yellow font-semibold"
                  : "bg-white shadow-[0_2px_10px_rgba(26,25,24,0.06)] hover:bg-warm-yellow border-2 border-transparent"
              }`}
            >
              Learnt ({pocket.learnt.length})
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "tricky"}
              onClick={() => {
                setActiveTab("tricky");
                setExpandedId(null);
              }}
              className={`py-2.5 px-4 rounded-full font-body text-body-md text-ink transition-colors duration-120 cursor-pointer ${
                activeTab === "tricky"
                  ? "border-2 border-ink bg-warm-yellow font-semibold"
                  : "bg-white shadow-[0_2px_10px_rgba(26,25,24,0.06)] hover:bg-warm-yellow border-2 border-transparent"
              }`}
            >
              Tricky ({pocket.tricky.length})
            </button>
          </div>

          <span className="font-body text-body-sm text-muted-ink">
            Tap a phrase for word-by-word meaning
          </span>
        </div>

        {/* Phrase Panel */}
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-8 sm:p-10 text-center">
            <p className="font-body text-body-lg text-muted-ink">
              {activeTab === "learnt"
                ? "Nothing here yet. Go have a chat."
                : "Nothing tricky so far."}
            </p>
          </div>
        ) : (
          <div
            role="tabpanel"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start"
          >
            {items.map((phrase) => (
              <PhraseCard
                key={phrase.id}
                phrase={phrase}
                expanded={expandedId === phrase.id}
                onToggle={() =>
                  setExpandedId((prev) =>
                    prev === phrase.id ? null : phrase.id
                  )
                }
                tone={activeTab === "tricky" ? "tricky" : "default"}
                showAudio
                audioLoading={mockFlags.audioLoading}
                audioFailed={mockFlags.errorState === "audio-failed"}
              />
            ))}
          </div>
        )}

        <div className="pt-4 flex justify-end">
          <button
            type="button"
            onClick={handleStepOutside}
            className="inline-flex items-center justify-center sm:min-w-[220px] w-full sm:w-auto px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
          >
            Step outside
          </button>
        </div>
      </main>

      <div className="h-4" aria-hidden="true" />
    </div>
  );
}

export default function PocketPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-paper">
          <p className="font-body text-body-lg text-muted-ink">Starting up…</p>
        </div>
      }
    >
      <PocketContent />
    </Suspense>
  );
}
