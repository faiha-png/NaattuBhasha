"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { STATIC_DOODLES } from "@/lib/doodles";
import { LoadingOverlay } from "@/components/StatusOverlay";

export default function CreateScenePage() {
  const router = useRouter();
  const { startCustomScene } = useApp();
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError("Tell us a little about the scene.");
      return;
    }
    setError("");
    setCreating(true);
    window.setTimeout(() => {
      startCustomScene(description);
      router.push("/briefing");
    }, 650);
  };

  return (
    <div className="min-h-dvh max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col justify-between gap-8 sm:gap-10">
      <LoadingOverlay state={creating ? "making-scene" : "none"} />
      <header className="flex items-center justify-between">
        <Link
          href="/"
          className="px-4 py-1.5 rounded-full border border-ink bg-transparent font-body text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120"
        >
          Back
        </Link>
        <div aria-hidden="true" />
      </header>

      <main className="max-w-4xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-10 my-auto">
        <div className="md:col-span-5 flex items-center justify-center">
          <img
            src={STATIC_DOODLES.palmTree.src}
            alt={STATIC_DOODLES.palmTree.alt}
            className="w-40 sm:w-52 h-auto object-contain doodle-img"
          />
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 flex flex-col items-start gap-5 w-full"
          noValidate
        >
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
              Where are you headed?
            </h1>
            <p className="font-body text-body-md text-muted-ink">
              Custom scenes are labelled as AI-written.
            </p>
          </div>

          <div className="w-full rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-5 sm:p-6 flex flex-col gap-3">
            <label
              htmlFor="scene-input"
              className="font-body text-body-sm text-ink"
            >
              Describe your situation
            </label>
            <textarea
              id="scene-input"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError("");
              }}
              placeholder="Booking a boat ride in Alleppey"
              className="w-full rounded-xl border-0 bg-soft-sand px-4 py-3 font-body text-body-md text-ink placeholder:text-muted-ink/80 focus:outline-none focus:ring-2 focus:ring-muted-blue resize-none"
            />
            {error && (
              <p className="font-body text-body-sm text-maroon" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed w-full sm:w-auto"
          >
            {creating ? "Setting the scene…" : "Create my scene"}
          </button>
        </form>
      </main>

      <div className="h-4" aria-hidden="true" />
    </div>
  );
}
