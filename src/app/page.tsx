"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { STATIC_DOODLES } from "@/lib/doodles";

export default function LandingPage() {
  const router = useRouter();
  const { shuffleScene } = useApp();

  const handleStepOutside = () => {
    shuffleScene();
    router.push("/briefing");
  };

  return (
    <div className="min-h-dvh max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col justify-between gap-8 sm:gap-10">
      {/* Top Minimal Bar */}
      <header className="flex items-center justify-between">
        <span className="font-display text-headline-lg text-ink">
          NaattuBhasha
        </span>
        <Link
          href="/pocket"
          className="px-4 py-1.5 rounded-full bg-white shadow-[0_2px_10px_rgba(26,25,24,0.06)] font-body text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120"
        >
          Pocket
        </Link>
      </header>

      {/* Desktop Two-Column Hero (stacks cleanly on mobile) */}
      <main className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-10 my-auto">
        <div className="md:col-span-6 flex flex-col items-start gap-6 order-2 md:order-1">
          <div className="flex flex-col gap-3 sm:gap-4">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink text-balance">
              Speak Malayalam on the street, one conversation a day.
            </h1>
            <p className="font-body text-body-lg text-muted-ink text-pretty max-w-md">
              Quick local encounters. No flashcards, no pressure.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleStepOutside}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer w-full sm:w-auto"
            >
              Step outside
            </button>
            <Link
              href="/create"
              className="inline-flex items-center justify-center font-body text-body-md text-ink underline underline-offset-4 decoration-ink/50 hover:decoration-ink px-2 py-2"
            >
              Make your own scene
            </Link>
          </div>
        </div>

        <div className="md:col-span-6 flex items-center justify-center order-1 md:order-2">
          <img
            src={STATIC_DOODLES.heroScene.src}
            alt={STATIC_DOODLES.heroScene.alt}
            className="w-full max-w-lg object-contain doodle-img"
          />
        </div>
      </main>

      <div className="h-4" aria-hidden="true" />
    </div>
  );
}
