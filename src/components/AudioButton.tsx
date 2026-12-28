"use client";

import React, { useState } from "react";
import { RotateCcw, Gauge, Volume2 } from "lucide-react";

interface AudioButtonProps {
  variant?: "replay" | "slow" | "icon";
  label?: string;
  loading?: boolean;
  failed?: boolean;
  onPlay?: () => void;
  className?: string;
  iconColorClass?: string;
}

export function AudioButton({
  variant = "replay",
  label,
  loading = false,
  failed = false,
  onPlay,
  className = "",
  iconColorClass = "text-forest-green",
}: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;
    setPlaying(true);
    onPlay?.();
    window.setTimeout(() => setPlaying(false), variant === "slow" ? 1100 : 750);
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        aria-label={label ?? (failed ? "Play again" : "Play phrase")}
        className={`shrink-0 p-2 rounded-full transition-colors duration-120 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 hover:bg-black/5 ${
          loading || playing ? "animate-pulse" : ""
        } ${className}`}
      >
        <Volume2 className={`w-5 h-5 ${iconColorClass}`} aria-hidden="true" />
      </button>
    );
  }

  const text = failed
    ? "Play again"
    : label ?? (variant === "slow" ? "Slow" : "Replay");

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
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
