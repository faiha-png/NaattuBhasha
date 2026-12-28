"use client";

import React, { useState } from "react";
import { RotateCcw, Gauge, Volume2 } from "lucide-react";

interface AudioButtonProps {
  variant?: "replay" | "slow" | "icon";
  label?: string;
  text?: string;
  loading?: boolean;
  failed?: boolean;
  onPlay?: () => void;
  className?: string;
  iconColorClass?: string;
}

export function AudioButton({
  variant = "replay",
  label,
  text: speakText,
  loading = false,
  failed = false,
  onPlay,
  className = "",
  iconColorClass = "text-forest-green",
}: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading || playing || !speakText) return;
    setPlaying(true);
    setError(false);
    onPlay?.();
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: speakText, slow: variant === "slow" }),
      });
      if (!res.ok) throw new Error("TTS request failed");
      const { audio } = await res.json();
      const player = new Audio(`data:audio/wav;base64,${audio}`);
      player.onended = () => setPlaying(false);
      await player.play();
    } catch {
      setError(true);
      setPlaying(false);
    }
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={loading || playing}
        aria-label={label ?? (failed ? "Play again" : "Play phrase")}
        className={`shrink-0 p-2 rounded-full transition-colors duration-120 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 hover:bg-black/5 ${
          loading || playing ? "animate-pulse" : ""
        } ${className}`}
      >
        <Volume2 className={`w-5 h-5 ${iconColorClass}`} aria-hidden="true" />
      </button>
    );
  }

  const text = failed || error
    ? "Play again"
    : label ?? (variant === "slow" ? "Slow" : "Replay");

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || playing}
      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-soft-sand font-body text-body-md text-ink hover:bg-warm-yellow transition-colors duration-120 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
        loading || playing ? "animate-pulse" : ""
      } ${className}`}
    >
      {variant === "slow" ? (
        <Gauge className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : (
        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      <span>{text}</span>
    </button>
  );
}
