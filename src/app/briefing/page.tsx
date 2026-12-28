"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Shuffle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getIndefiniteArticle } from "@/lib/deck";
import { getCharacterDoodle } from "@/lib/doodles";

export default function BriefingPage() {
  const { hydrated, scene, shuffleScene } = useApp();

  useEffect(() => {
    if (hydrated && !scene) {
      shuffleScene();
    }
  }, [hydrated, scene, shuffleScene]);

  if (!scene) {
    return (
      <div className="min-h-dvh max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex items-center justify-center">
        <p className="font-body text-body-lg text-muted-ink">Starting up…</p>
      </div>
    );
  }

  const doodle = getCharacterDoodle(scene.person);
  const personDesc = `${scene.temperament} ${scene.person}`;
  const roleArticle = getIndefiniteArticle(scene.role);
  const personArticle = getIndefiniteArticle(personDesc);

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
        <button
          type="button"
          onClick={shuffleScene}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white shadow-[0_2px_10px_rgba(26,25,24,0.06)] font-body text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
        >
          <Shuffle className="w-4 h-4" aria-hidden="true" />
          <span>Shuffle</span>
        </button>
      </header>

      {/* Narrative Briefing */}
      <main className="max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-10 my-auto">
        <div className="md:col-span-5 flex items-center justify-center">
          <img
            src={doodle.src}
            alt={doodle.alt}
            className="w-48 sm:w-56 max-h-72 object-contain doodle-img"
          />
        </div>

        <div className="md:col-span-7 flex flex-col items-start gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
              Your scene
            </h1>
            {scene.isCustom && (
              <span className="px-3 py-0.5 rounded-full bg-forest-green/10 font-body text-body-sm text-forest-green">
                AI-written
              </span>
            )}
          </div>

          <p className="font-body text-body-lg text-ink leading-relaxed text-balance">
            You’re {roleArticle}{" "}
            <strong className="font-bold text-role-blue">{scene.role}</strong>.
            Your goal is to{" "}
            <strong className="font-bold text-forest-green">
              {scene.goal}
            </strong>{" "}
            at the {scene.place} with {personArticle}{" "}
            <strong className="font-bold text-maroon">{personDesc}</strong>.
          </p>

          <div className="w-full rounded-2xl bg-warm-yellow px-6 py-4">
            <p className="font-body text-body-md text-ink">
              <strong className="font-bold">Curveball:</strong>{" "}
              <span>{scene.curveball}.</span>
            </p>
          </div>

          <Link
            href="/scene"
            className="inline-flex items-center justify-center px-8 py-3 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 w-full sm:w-auto"
          >
            Walk up
          </Link>
        </div>
      </main>

      <div className="h-4" aria-hidden="true" />
    </div>
  );
}
