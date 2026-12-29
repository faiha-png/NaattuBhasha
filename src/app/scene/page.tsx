"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EyeOff } from "lucide-react";
import { SceneHeader } from "@/components/SceneHeader";
import { AudioButton } from "@/components/AudioButton";
import { PhraseCard } from "@/components/PhraseCard";
import { MicPrompt } from "@/components/MicPrompt";
import { ErrorBanner } from "@/components/StatusOverlay";
import { useApp } from "@/context/AppContext";
import { getCharacterDoodle, STATIC_DOODLES } from "@/lib/doodles";
import {
  getMissedWordsAsPhrases,
} from "@/lib/mock-data";
import type { ConversationTurn, Phrase } from "@/lib/types";
import { heardFlags } from "@/lib/heard";

type SceneStep = "question" | "reply-help" | "recall" | "check";
type CheckResult = "all-heard" | "missed" | "fourth-fail";

export default function ScenePage() {
  const router = useRouter();
  const {
    hydrated,
    scene,
    shuffleScene,
    recordReply,
    recordFailedTry,
    failedTries,
    finishScene,
    mockFlags,
    setMockFlags,
  } = useApp();

  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [history, setHistory] = useState<{ character: string; learner: string }[]>([]);
  const [turnError, setTurnError] = useState(false);
  const [errorReason, setErrorReason] = useState("");
  const [waiting, setWaiting] = useState(false);
  const requested = useRef(false);
  const [step, setStep] = useState<SceneStep>("question");
  const [expandedPhraseId, setExpandedPhraseId] = useState<string | null>(null);
  const [selectedPhrase, setSelectedPhrase] = useState<Phrase | null>(null);

  // "Or type it in English" mock translate state
  const [englishInput, setEnglishInput] = useState("");
  const [translating, setTranslating] = useState(false);
  const [translatedPhrase, setTranslatedPhrase] = useState<Phrase | null>(null);
  const [translateError, setTranslateError] = useState(false);

  // Recall recording state
  const [isRecording, setIsRecording] = useState(false);
  const [silentHint, setSilentHint] = useState(false);
  const [checking, setChecking] = useState(false);
  const [sttError, setSttError] = useState(false);
  const [heardWords, setHeardWords] = useState<ConversationTurn["heardSample"]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check result state
  const [checkResult, setCheckResult] = useState<CheckResult>("all-heard");

  useEffect(() => {
    if (hydrated && !scene) {
      shuffleScene();
    }
  }, [hydrated, scene, shuffleScene]);

  const loadTurn = useCallback(
    async (past: { character: string; learner: string }[]) => {
      if (!scene) return;
      setTurnError(false);
      try {
        const res = await fetch("/api/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scene, history: past }),
          signal: AbortSignal.timeout(60000),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(`${res.status}: ${body?.reason ?? "request failed"}`);
        }
        const next: ConversationTurn = { ...(await res.json()), heardSample: [] };
        setTurns((t) => [...t.slice(0, past.length), next]);
        return true;
      } catch (err) {
        setErrorReason(err instanceof Error ? err.message : "");
        setTurnError(true);
        return false;
      }
    },
    [scene]
  );

  useEffect(() => {
    if (!hydrated || !scene || requested.current) return;
    requested.current = true;
    loadTurn([]);
  }, [hydrated, scene, loadTurn]);

  const turn = turns[history.length];

  useEffect(() => {
    return () => {
      const recorder = recorderRef.current;
      recorderRef.current = null;
      if (recorder?.state === "recording") recorder.stop();
    };
  }, [step]);

  if (!scene || !turn) {
    if (scene && turnError) {
      return (
        <div className="min-h-dvh flex flex-col items-center justify-center gap-4 bg-paper">
          <p className="font-body text-body-lg text-ink">Chettan got distracted.</p>
          <p className="px-6 text-center text-body-sm text-muted-ink">{errorReason}</p>
          <button
            type="button"
            onClick={() => loadTurn(history)}
            className="px-8 py-3 rounded-full border-2 border-ink bg-white text-ink cursor-pointer"
          >
            Retry
          </button>
          <Link href="/" className="underline text-ink">Back home</Link>
        </div>
      );
    }
    return (
      <div className="min-h-dvh flex items-center justify-center bg-paper">
        <p className="font-body text-body-lg text-muted-ink">Starting up…</p>
      </div>
    );
  }

  const isLastTurn = !!turn.done;
  const reply = selectedPhrase ?? turn.suggestions[0];
  const replyWords = reply.malayalam.split(/\s+/).map((word) => ({
    word,
    meaning:
      reply.chunks.find((c) => c.word.toLowerCase() === word.toLowerCase())?.meaning ?? reply.meaning,
    heard: true,
  }));
  const doodle = getCharacterDoodle(scene.person);

  const progressDash: 1 | 2 | 3 | 4 =
    step === "question"
      ? 1
      : step === "reply-help"
        ? 2
        : step === "recall"
          ? 3
          : 4;

  const handleBack = () => {
    if (step === "question") {
      router.push("/briefing");
      return;
    }
    if (step === "reply-help") {
      setStep("question");
      return;
    }
    if (step === "recall") {
      setIsRecording(false);
      setStep("reply-help");
      return;
    }
    setStep("recall");
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    const english = englishInput.trim();
    if (!english) return;
    setTranslateError(false);
    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: english }),
      });
      if (!res.ok) throw new Error("Translate request failed");
      const { malayalam, script, chunks } = await res.json();
      const built: Phrase = {
        id: `translated-${Date.now()}`,
        malayalam,
        script,
        meaning: english,
        chunks,
      };
      setTranslatedPhrase(built);
      setSelectedPhrase(built);
    } catch {
      setTranslatedPhrase(null);
      setTranslateError(true);
    } finally {
      setTranslating(false);
    }
  };

  const checkRecording = async (blob: Blob) => {
    setChecking(true);
    setSttError(false);
    try {
      // Compare in Malayalam script when it lines up with the words on screen.
      const scriptWords = reply.script?.trim().split(/\s+/) ?? [];
      const useScript = scriptWords.length === replyWords.length;
      const type = blob.type.split(";")[0] || "audio/webm";
      const form = new FormData();
      form.append("audio", new File([blob], `reply.${type.split("/")[1]}`, { type }));
      form.append("mode", useScript ? "transcribe" : "translit");

      const res = await fetch("/api/stt", {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error("STT request failed");
      const { transcript } = await res.json();

      // Silent recordings don't count as a try
      if (!transcript?.trim()) {
        setSilentHint(true);
        return;
      }

      const flags = heardFlags(
        useScript ? scriptWords : replyWords.map((w) => w.word),
        transcript
      );
      const results = replyWords.map((w, i) => ({ ...w, heard: flags[i] }));
      setHeardWords(results);

      if (flags.every(Boolean)) {
        recordReply(reply);
        setCheckResult("all-heard");
      } else {
        recordFailedTry(getMissedWordsAsPhrases(results));
        setCheckResult(failedTries + 1 >= 4 ? "fourth-fail" : "missed");
      }
      setStep("check");
    } catch {
      setSttError(true);
    } finally {
      setChecking(false);
    }
  };

  const handleTapMic = async () => {
    setSilentHint(false);
    setSttError(false);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMockFlags((f) => ({ ...f, micState: "unsupported" }));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const parts: Blob[] = [];
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (stopTimer.current) clearTimeout(stopTimer.current);
        setIsRecording(false);
        // A cancelled recording has had its ref cleared.
        if (recorderRef.current !== recorder) return;
        recorderRef.current = null;
        checkRecording(new Blob(parts, { type: recorder.mimeType }));
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      // The API accepts up to 30 seconds.
      stopTimer.current = setTimeout(() => recorder.state === "recording" && recorder.stop(), 25000);
    } catch {
      setMockFlags((f) => ({ ...f, micState: "denied" }));
    }
  };

  const handleFinishRecording = () => {
    recorderRef.current?.stop();
  };

  const handleContinueAfterSuccess = async () => {
    if (isLastTurn) {
      finishScene();
      router.push("/ticket");
      return;
    }
    const past = [...history, { character: turn.prompt.script ?? turn.prompt.malayalam, learner: reply.script ?? reply.malayalam }];
    // Stay on this screen until the next line is ready.
    setWaiting(true);
    const ok = await loadTurn(past);
    setWaiting(false);
    if (!ok) return;
    setHistory(past);
    setExpandedPhraseId(null);
    setSelectedPhrase(null);
    setEnglishInput("");
    setTranslatedPhrase(null);
    setStep("question");
  };

  const missedWords = heardWords.filter((w) => !w.heard);

  return (
    <div className="min-h-dvh max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col justify-between gap-8 sm:gap-10">
      <SceneHeader step={progressDash} onBack={handleBack} />

      <div className="max-w-4xl w-full mx-auto flex flex-col gap-5 my-auto">
        <ErrorBanner
          error={mockFlags.errorState}
          onRetry={() => setMockFlags((f) => ({ ...f, errorState: "none" }))}
          onKeepWaiting={() =>
            setMockFlags((f) => ({ ...f, errorState: "none" }))
          }
        />

        {/* 3. Question */}
        {step === "question" && (
          <main className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-10">
            <div className="md:col-span-5 flex flex-col items-center gap-2">
              <img
                src={doodle.src}
                alt={doodle.alt}
                className="w-44 sm:w-52 max-h-64 object-contain doodle-img"
              />
              <span className="font-body text-body-sm text-muted-ink text-center">
                {scene.characterName}, {scene.person}
              </span>
            </div>

            <div className="md:col-span-7 flex flex-col gap-6">
              <div className="w-full rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-6 sm:p-8 flex flex-col gap-4">
                <p className="font-display text-display-lg-mobile text-ink text-balance">
                  “{turn.prompt.malayalam}”
                </p>
                <p className="font-body text-body-lg text-muted-ink">
                  {turn.prompt.meaning}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <AudioButton
                    variant="replay"
                    text={turn.prompt.script ?? turn.prompt.malayalam}
                    loading={mockFlags.audioLoading}
                    failed={mockFlags.errorState === "audio-failed"}
                  />
                  <AudioButton
                    variant="slow"
                    text={turn.prompt.script ?? turn.prompt.malayalam}
                    loading={mockFlags.audioLoading}
                    failed={mockFlags.errorState === "audio-failed"}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep("reply-help")}
                  className="inline-flex items-center justify-center sm:min-w-[200px] w-full sm:w-auto px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
                >
                  Reply
                </button>
              </div>
            </div>
          </main>
        )}

        {/* 4. Reply help */}
        {step === "reply-help" && (
          <main className="grid grid-cols-1 md:grid-cols-12 items-start gap-8 md:gap-10">
            <div className="md:col-span-7 flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
                  What you could say
                </h1>
                <p className="font-body text-body-md text-muted-ink">
                  Tap a line to break it down.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {turn.suggestions.map((phrase) => (
                  <PhraseCard
                    key={phrase.id}
                    phrase={phrase}
                    expanded={expandedPhraseId === phrase.id}
                    onToggle={() => {
                      setSelectedPhrase(phrase);
                      setExpandedPhraseId((prev) =>
                        prev === phrase.id ? null : phrase.id
                      );
                    }}
                    audioLoading={mockFlags.audioLoading}
                    audioFailed={mockFlags.errorState === "audio-failed"}
                  />
                ))}
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col gap-5 md:pt-12">
              <form
                onSubmit={handleTranslate}
                className="rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-5 sm:p-6 flex flex-col gap-3"
              >
                <label
                  htmlFor="my-way-input"
                  className="font-body text-body-sm text-ink"
                >
                  Or type it in English
                </label>
                <input
                  id="my-way-input"
                  maxLength={200}
                  type="text"
                  value={englishInput}
                  onChange={(e) => setEnglishInput(e.target.value)}
                  placeholder="Type your reply in English"
                  className="w-full rounded-full border-0 bg-soft-sand px-4 py-2.5 font-body text-body-md text-ink placeholder:text-muted-ink focus:outline-none focus:ring-2 focus:ring-muted-blue"
                />
                <button
                  type="submit"
                  disabled={translating || !englishInput.trim()}
                  className="self-start px-5 py-2 rounded-full border border-ink bg-white font-body text-body-sm text-ink hover:bg-warm-yellow transition-colors duration-120 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {translating ? "Finding the words…" : "Translate"}
                </button>

                {translateError && (
                  <p className="font-body text-body-sm text-maroon" role="alert">
                    Couldn’t translate that. Try again.
                  </p>
                )}

                {translatedPhrase && !translateError && (
                  <div className="border-t border-perforated-line pt-3 mt-1 flex items-center justify-between gap-2">
                    <div className="flex flex-col min-w-0">
                      <span className="font-display text-title-md text-ink">
                        {translatedPhrase.malayalam}
                      </span>
                      <span className="font-body text-body-sm text-muted-ink">
                        {translatedPhrase.meaning}
                      </span>
                    </div>
                    <AudioButton
                      variant="icon"
                      text={translatedPhrase.malayalam}
                      loading={mockFlags.audioLoading}
                      failed={mockFlags.errorState === "audio-failed"}
                    />
                  </div>
                )}
              </form>

              <button
                type="button"
                onClick={() => {
                  setSilentHint(false);
                  setIsRecording(false);
                  setStep("recall");
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
              >
                <EyeOff className="w-5 h-5" aria-hidden="true" />
                <span>OK, hide it</span>
              </button>
            </div>
          </main>
        )}

        {/* 5. Recall */}
        {step === "recall" && (
          <main className="max-w-2xl w-full mx-auto flex flex-col items-center text-center gap-8">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
              Now from memory
            </h1>

            {mockFlags.micState !== "ready" &&
            mockFlags.micState !== "silent" ? (
              <MicPrompt
                state={mockFlags.micState}
                onAllow={() =>
                  setMockFlags((f) => ({ ...f, micState: "ready" }))
                }
                onNotNow={() => setStep("reply-help")}
                onCheckAgain={() =>
                  setMockFlags((f) => ({ ...f, micState: "ready" }))
                }
              />
            ) : checking ? (
              <p className="font-body text-body-lg text-muted-ink">Listening back…</p>
            ) : isRecording ? (
              <div className="flex flex-col items-center gap-6">
                <div className="w-48 h-48 sm:w-52 sm:h-52 rounded-full border-2 border-ink bg-warm-yellow shadow-[0_6px_24px_rgba(26,25,24,0.1)] flex flex-col items-center justify-center gap-3">
                  <div
                    className="flex items-center justify-center gap-1.5 h-12"
                    aria-hidden="true"
                  >
                    <span className="w-1.5 h-10 rounded-full bg-ink animate-wave-1" />
                    <span className="w-1.5 h-12 rounded-full bg-ink animate-wave-2" />
                    <span className="w-1.5 h-8 rounded-full bg-ink animate-wave-3" />
                    <span className="w-1.5 h-12 rounded-full bg-ink animate-wave-4" />
                    <span className="w-1.5 h-9 rounded-full bg-ink animate-wave-5" />
                  </div>
                  <span className="font-body font-semibold text-body-md text-ink">
                    Listening…
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleFinishRecording}
                  className="inline-flex items-center justify-center min-w-[180px] px-8 py-3 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-5">
                <button
                  type="button"
                  onClick={handleTapMic}
                  aria-label="Tap and speak your Malayalam reply"
                  className="w-48 h-48 sm:w-52 sm:h-52 rounded-full border-2 border-ink bg-mic-bg shadow-[0_6px_24px_rgba(26,25,24,0.08)] flex flex-col items-center justify-center gap-1 hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
                >
                  <img
                    src={STATIC_DOODLES.mic.src}
                    alt={STATIC_DOODLES.mic.alt}
                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain doodle-img"
                  />
                  <span className="font-body font-semibold text-body-md text-ink">
                    Tap and speak
                  </span>
                </button>

                {sttError && (
                  <p className="text-body-sm text-ink">
                    Couldn’t check that. Tap the mic to try again.
                  </p>
                )}

                {silentHint && (
                  <MicPrompt
                    state="silent"
                    onRetrySilent={handleTapMic}
                  />
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setIsRecording(false);
                setStep("reply-help");
              }}
              className="font-body text-body-md text-ink underline underline-offset-4 decoration-ink/50 hover:decoration-ink cursor-pointer"
            >
              Peek again
            </button>
          </main>
        )}

        {/* 6a. All words heard */}
        {step === "check" && checkResult === "all-heard" && (
          <main className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-10">
            <div className="md:col-span-5 flex flex-col items-center gap-2">
              <img
                src={doodle.src}
                alt={doodle.alt}
                className="w-40 sm:w-48 max-h-60 object-contain doodle-img"
              />
            </div>

            <div className="md:col-span-7 flex flex-col gap-6">
              <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
                That landed!
              </h1>

              <div className="rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-6 flex flex-wrap gap-2">
                {heardWords.map((w, i) => (
                  <span
                    key={`${w.word}-${i}`}
                    className="px-4 py-1.5 rounded-full bg-forest-green/12 text-forest-green font-display text-title-lg"
                  >
                    {w.word}
                  </span>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleContinueAfterSuccess}
                  disabled={waiting}
                  className="inline-flex items-center justify-center sm:min-w-[220px] w-full sm:w-auto px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
                >
                  {isLastTurn
                    ? "Get my ticket"
                    : waiting
                      ? `${scene.characterName} is thinking…`
                      : "Keep talking"}
                </button>
              </div>
              {turnError && (
                <p className="text-right text-body-sm text-ink">
                  Chettan got distracted. Tap Keep talking again. {errorReason}
                </p>
              )}
            </div>
          </main>
        )}

        {/* 6b. Words missed */}
        {step === "check" && checkResult === "missed" && (
          <main className="max-w-3xl w-full mx-auto flex flex-col gap-6">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
              Almost. One more go.
            </h1>

            <div className="rounded-2xl bg-white shadow-[0_2px_12px_rgba(26,25,24,0.06)] p-6 flex flex-col gap-5">
              <div className="flex flex-wrap gap-2.5">
                {heardWords.map((w, i) => (
                  <span
                    key={`${w.word}-${i}`}
                    className={`px-4 py-1.5 rounded-full font-display text-title-lg ${
                      w.heard
                        ? "bg-forest-green/12 text-forest-green"
                        : "border-2 border-maroon text-maroon bg-white"
                    }`}
                  >
                    {w.word}
                  </span>
                ))}
              </div>

              {missedWords.length > 0 && (
                <div className="border-t border-perforated-line pt-4 flex flex-col gap-2">
                  <div className="flex flex-wrap gap-2">
                    {missedWords.map((w, i) => (
                      <span
                        key={`${w.word}-meaning-${i}`}
                        className="px-3 py-1 rounded-full bg-soft-sand font-body text-body-sm text-ink"
                      >
                        <strong className="font-display text-title-md text-maroon">
                          {w.word.replace(/[.,!?]+$/g, "")}
                        </strong>{" "}
                        ({w.meaning})
                      </span>
                    ))}
                  </div>
                  <p className="font-body text-body-sm text-muted-ink">
                    Saved to your Tricky pocket.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-4">
              <button
                type="button"
                onClick={() => setStep("reply-help")}
                className="font-body text-body-md text-ink underline underline-offset-4 decoration-ink/50 hover:decoration-ink cursor-pointer"
              >
                See the reply again
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRecording(false);
                  setStep("recall");
                }}
                className="inline-flex items-center justify-center sm:min-w-[200px] w-full sm:w-auto px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120 cursor-pointer"
              >
                Try again
              </button>
            </div>
          </main>
        )}

        {/* 6c. Fourth failed try */}
        {step === "check" && checkResult === "fourth-fail" && (
          <main className="max-w-lg w-full mx-auto flex flex-col items-center text-center gap-6">
            <img
              src={STATIC_DOODLES.auto.src}
              alt={STATIC_DOODLES.auto.alt}
              className="w-52 sm:w-60 h-auto object-contain doodle-img"
            />
            <div className="flex flex-col gap-2">
              <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-ink">
                Let’s practise those first.
              </h1>
              <p className="font-body text-body-lg text-muted-ink">
                Saved to your Tricky pocket.
              </p>
            </div>
            <Link
              href="/pocket?tab=tricky"
              className="inline-flex items-center justify-center sm:min-w-[220px] w-full sm:w-auto px-8 py-3.5 rounded-full border-2 border-ink bg-white text-ink font-body font-semibold text-body-lg hover:bg-warm-yellow transition-colors duration-120"
            >
              Open Pocket
            </Link>
          </main>
        )}
      </div>

      <div className="h-4" aria-hidden="true" />
    </div>
  );
}
