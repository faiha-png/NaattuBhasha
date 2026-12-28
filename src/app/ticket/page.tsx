"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { getCharacterDoodle, STATIC_DOODLES } from "@/lib/doodles";

export default function TicketPage() {
  const router = useRouter();
  const {
    hydrated,
    scene,
    ticket,
    pocket,
    shuffleScene,
    finishScene,
    resetSceneProgress,
    mockFlags,
  } = useApp();

  useEffect(() => {
    if (!hydrated) return;
    if (!scene) {
      shuffleScene();
      return;
    }
    if (!ticket) {
      finishScene();
    }
  }, [hydrated, scene, ticket, shuffleScene, finishScene]);

  const effectiveGoalMet =
    process.env.NODE_ENV === "development"
      ? mockFlags.ticketOutcome === "goal-met"
      : ticket?.goalMet ?? true;

  if (!scene || !ticket) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-paper">
        <p className="font-body text-body-lg text-muted-ink">Starting up…</p>
      </div>
    );
  }

  const handleStepOutsideAgain = () => {
    shuffleScene();
    router.push("/briefing");
  };

  const handleRetryScene = () => {
    resetSceneProgress();
    router.push("/scene");
  };

  const characterDoodle = getCharacterDoodle(scene.person);
  const learntCount = ticket.repliesCount;
  const savedCount = ticket.phrasesSavedCount || pocket.learnt.length + pocket.tricky.length;

  return (
    <div className="min-h-dvh max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-5 sm:py-6 flex flex-col justify-between gap-4 sm:gap-6">
      {/* Top Bar */}
      <header className="flex items-center justify-between shrink-0">
        <Link
          href="/scene"
          className="px-4 py-1.5 rounded-full border border-ink bg-transparent font-body font-medium text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120"
        >
          Back
        </Link>
        <Link
          href="/pocket"
          className="px-4 py-1.5 rounded-full bg-white shadow-[0_2px_10px_rgba(26,25,24,0.06)] font-body font-normal text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120"
        >
          Pocket
        </Link>
      </header>

      {effectiveGoalMet ? (
        /* 7a. Ticket stub matching design/7._ticket_stub_desktop_red exactly */
        <main className="max-w-xl w-full mx-auto flex flex-col items-center gap-6 sm:gap-7 my-auto py-2">
          <article className="w-full rounded-2xl border border-[#C9BFA9] bg-[#FAF4E6] shadow-[0_6px_24px_rgba(26,25,24,0.17)] overflow-hidden sm:rotate-2">
            {/* Ticket Header Strip — no invented scene number */}
            <div className="bg-[#b94033] text-[#FAF4E6] px-6 sm:px-8 py-2.5 flex items-center justify-between font-mono text-body-sm">
              <span>NaattuBhasha</span>
              <span>{ticket.dateLabel}</span>
            </div>

            {/* Ticket Top */}
            <div className="m-3 mb-0 rounded-xl border border-dashed border-[#C9BFA9] px-5 py-4 sm:px-6 sm:py-5 flex flex-col items-center text-center gap-3">
              <img
                src={STATIC_DOODLES.crowTicket.src}
                alt={STATIC_DOODLES.crowTicket.alt}
                className="w-28 h-24 sm:w-32 sm:h-28 object-contain doodle-img"
              />
              <div className="flex flex-col items-center gap-1">
                <span className="px-3 py-0.5 rounded-full bg-forest-green/10 font-body font-medium text-body-sm text-forest-green">
                  Scene complete
                </span>
                <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-[#b94033] leading-tight text-balance">
                  {ticket.heading}
                </h1>
                <p className="font-body text-body-lg text-muted-ink">
                  {ticket.reactionLine}
                </p>
              </div>
            </div>

            {/* Perforated Divider with Side Notches */}
            <div className="relative flex items-center justify-between py-1.5 sm:py-2">
              <span
                className="w-5 h-5 -ml-2.5 rounded-full bg-paper border border-[#C9BFA9]"
                aria-hidden="true"
              />
              <div
                className="flex-1 border-t-2 border-dashed border-[#C9BFA9] mx-2"
                aria-hidden="true"
              />
              <span
                className="w-5 h-5 -mr-2.5 rounded-full bg-paper border border-[#C9BFA9]"
                aria-hidden="true"
              />
            </div>

            {/* Ticket Stub Bottom */}
            <div className="bg-[#F2E8D0]/80 px-6 sm:px-8 pb-4 sm:pb-5 pt-1.5 sm:pt-2 flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <span className="font-body font-medium text-body-sm text-muted-ink">
                  Learnt
                </span>
                <span className="font-display text-headline-md text-ink">
                  {learntCount} {learntCount === 1 ? "phrase" : "phrases"}
                </span>
              </div>
              <div className="flex flex-col text-right">
                <span className="font-body font-medium text-body-sm text-muted-ink">
                  Saved to Pocket
                </span>
                <span className="font-display text-headline-md text-ink">
                  {savedCount} {savedCount === 1 ? "word" : "words"}
                </span>
              </div>
            </div>
          </article>

          <button
            type="button"
            onClick={handleStepOutsideAgain}
            className="inline-flex items-center justify-center sm:min-w-[260px] w-full sm:w-auto px-8 py-3 sm:py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
          >
            Step outside again
          </button>
        </main>
      ) : (
        /* 7b. Goal not met */
        <main className="max-w-lg w-full mx-auto flex flex-col items-center text-center gap-6 my-auto">
          <img
            src={characterDoodle.src}
            alt={characterDoodle.alt}
            className="w-40 sm:w-44 h-44 sm:h-48 object-contain doodle-img"
          />

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
              Not this time.
            </h1>
            <p className="font-body text-body-lg text-muted-ink">
              {ticket.tip ||
                "Start with a quick greeting like “Chetta” and keep your first line short."}
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleRetryScene}
              className="inline-flex items-center justify-center sm:min-w-[260px] w-full sm:w-auto px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
            >
              Try this scene again
            </button>
            <button
              type="button"
              onClick={handleStepOutsideAgain}
              className="font-body text-body-md text-ink underline underline-offset-4 decoration-ink/50 hover:decoration-ink cursor-pointer"
            >
              New scene
            </button>
          </div>
        </main>
      )}

      <div className="h-2 sm:h-4 shrink-0" aria-hidden="true" />
    </div>
  );
}
