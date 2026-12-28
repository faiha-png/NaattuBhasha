"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createCustomMockScene, drawNextScene } from "@/lib/deck";
import { buildMockTicket } from "@/lib/mock-data";
import type {
  DeckHistory,
  MockFlags,
  Phrase,
  PocketState,
  Scene,
  TicketResult,
} from "@/lib/types";

const STORAGE_POCKET = "naattubhasha_pocket_v1";
const STORAGE_DECK = "naattubhasha_deck_v1";
const STORAGE_SCENE = "naattubhasha_scene_v1";
const STORAGE_TICKET = "naattubhasha_ticket_v1";

const DEFAULT_POCKET: PocketState = { learnt: [], tricky: [] };
const DEFAULT_DECK: DeckHistory = { usedCombos: [], lastCurveball: null };
const DEFAULT_MOCK_FLAGS: MockFlags = {
  recallOutcome: "all-heard",
  ticketOutcome: "goal-met",
  micState: "ready",
  overlayState: "none",
  errorState: "none",
  audioLoading: false,
};

interface AppContextValue {
  hydrated: boolean;
  scene: Scene | null;
  pocket: PocketState;
  ticket: TicketResult | null;
  repliesCount: number;
  savedThisScene: number;
  failedTries: number;
  mockFlags: MockFlags;
  shuffleScene: () => Scene;
  startCustomScene: (promptText: string) => Scene;
  resetSceneProgress: () => void;
  recordReply: (phrase?: Phrase | null) => void;
  recordFailedTry: (missedWords: Phrase[]) => number;
  addToPocket: (bucket: "learnt" | "tricky", phrases: Phrase[]) => void;
  clearPocket: () => void;
  finishScene: (forceOutcome?: "goal-met" | "goal-not-met") => TicketResult | null;
  setMockFlags: React.Dispatch<React.SetStateAction<MockFlags>>;
  resetMockFlags: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function dedupePhrases(existing: Phrase[], incoming: Phrase[]): Phrase[] {
  const seen = new Set(existing.map((p) => p.malayalam.toLowerCase().trim()));
  const next = [...existing];
  for (const phrase of incoming) {
    const key = phrase.malayalam.toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    next.push(phrase);
  }
  return next;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [pocket, setPocket] = useState<PocketState>(DEFAULT_POCKET);
  const [deckHistory, setDeckHistory] = useState<DeckHistory>(DEFAULT_DECK);
  const [scene, setScene] = useState<Scene | null>(null);
  const [ticket, setTicket] = useState<TicketResult | null>(null);
  const [repliesCount, setRepliesCount] = useState(0);
  const [savedThisScene, setSavedThisScene] = useState(0);
  const [failedTries, setFailedTries] = useState(0);
  const [mockFlags, setMockFlags] = useState<MockFlags>(DEFAULT_MOCK_FLAGS);

  useEffect(() => {
    try {
      const rawPocket = localStorage.getItem(STORAGE_POCKET);
      if (rawPocket) setPocket(JSON.parse(rawPocket));

      const rawDeck = localStorage.getItem(STORAGE_DECK);
      if (rawDeck) setDeckHistory(JSON.parse(rawDeck));

      const rawScene = sessionStorage.getItem(STORAGE_SCENE);
      if (rawScene) setScene(JSON.parse(rawScene));

      const rawTicket = sessionStorage.getItem(STORAGE_TICKET);
      if (rawTicket) setTicket(JSON.parse(rawTicket));
    } catch {
      // Ignore storage read errors (e.g. private browsing restrictions)
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_POCKET, JSON.stringify(pocket));
    } catch {
      // Ignore storage write errors
    }
  }, [pocket, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_DECK, JSON.stringify(deckHistory));
    } catch {
      // Ignore storage write errors
    }
  }, [deckHistory, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (scene) {
        sessionStorage.setItem(STORAGE_SCENE, JSON.stringify(scene));
      }
    } catch {
      // Ignore
    }
  }, [scene, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (ticket) {
        sessionStorage.setItem(STORAGE_TICKET, JSON.stringify(ticket));
      }
    } catch {
      // Ignore
    }
  }, [ticket, hydrated]);

  const resetSceneProgress = useCallback(() => {
    setRepliesCount(0);
    setSavedThisScene(0);
    setFailedTries(0);
    setTicket(null);
  }, []);

  const shuffleScene = useCallback(() => {
    const { scene: nextScene, nextHistory } = drawNextScene(deckHistory);
    setDeckHistory(nextHistory);
    setScene(nextScene);
    setRepliesCount(0);
    setSavedThisScene(0);
    setFailedTries(0);
    setTicket(null);
    return nextScene;
  }, [deckHistory]);

  const startCustomScene = useCallback((promptText: string) => {
    const nextScene = createCustomMockScene(promptText);
    setScene(nextScene);
    setRepliesCount(0);
    setSavedThisScene(0);
    setFailedTries(0);
    setTicket(null);
    return nextScene;
  }, []);

  const addToPocket = useCallback(
    (bucket: "learnt" | "tricky", phrases: Phrase[]) => {
      if (phrases.length === 0) return;
      setPocket((prev) => {
        const updated = dedupePhrases(prev[bucket], phrases);
        const addedCount = updated.length - prev[bucket].length;
        if (addedCount > 0) {
          setSavedThisScene((c) => c + addedCount);
        }
        return { ...prev, [bucket]: updated };
      });
    },
    []
  );

  const recordReply = useCallback(
    (phrase?: Phrase | null) => {
      setRepliesCount((c) => c + 1);
      if (phrase) {
        addToPocket("learnt", [phrase]);
      }
    },
    [addToPocket]
  );

  const recordFailedTry = useCallback(
    (missedWords: Phrase[]) => {
      if (missedWords.length > 0) {
        addToPocket("tricky", missedWords);
      }
      let nextCount = 0;
      setFailedTries((prev) => {
        nextCount = prev + 1;
        return nextCount;
      });
      return nextCount;
    },
    [addToPocket]
  );

  const clearPocket = useCallback(() => {
    setPocket(DEFAULT_POCKET);
  }, []);

  const finishScene = useCallback(
    (forceOutcome?: "goal-met" | "goal-not-met") => {
      if (!scene) return null;
      const outcome = forceOutcome ?? mockFlags.ticketOutcome;
      const built = buildMockTicket(
        scene,
        outcome === "goal-met",
        Math.max(repliesCount, 1),
        savedThisScene
      );
      setTicket(built);
      return built;
    },
    [scene, mockFlags.ticketOutcome, repliesCount, savedThisScene]
  );

  const resetMockFlags = useCallback(() => {
    setMockFlags(DEFAULT_MOCK_FLAGS);
  }, []);

  return (
    <AppContext.Provider
      value={{
        hydrated,
        scene,
        pocket,
        ticket,
        repliesCount,
        savedThisScene,
        failedTries,
        mockFlags,
        shuffleScene,
        startCustomScene,
        resetSceneProgress,
        recordReply,
        recordFailedTry,
        addToPocket,
        clearPocket,
        finishScene,
        setMockFlags,
        resetMockFlags,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
