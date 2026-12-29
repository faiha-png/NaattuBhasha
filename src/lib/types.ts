export interface EncounterRow {
  person: string;
  temperament: string;
  place: string;
  goals: string[];
  roles: string[];
  curveballs: string[];
}

export interface Scene {
  id: string;
  person: string;
  characterName: string;
  temperament: string;
  place: string;
  goal: string;
  role: string;
  curveball: string;
  isCustom?: boolean;
  customPrompt?: string;
}

export interface WordChunk {
  word: string;
  meaning: string;
}

export interface Phrase {
  id: string;
  malayalam: string; // transliterated in English letters
  script?: string; // Malayalam script, used for speech
  meaning: string;
  chunks: WordChunk[];
}

export interface ConversationTurn {
  prompt: {
    malayalam: string;
    script?: string;
    meaning: string;
  };
  done?: boolean;
  suggestions: Phrase[];
  heardSample: {
    word: string;
    meaning: string;
    heard: boolean;
  }[];
}

export interface TicketResult {
  goalMet: boolean;
  heading: string;
  person: string;
  curveballBeaten: string;
  reactionLine: string;
  reactionMeaning: string;
  takeawayPhrase: Phrase;
  tip: string;
  repliesCount: number;
  phrasesSavedCount: number;
  dateLabel: string;
}

export interface PocketState {
  learnt: Phrase[];
  tricky: Phrase[];
}

export interface DeckHistory {
  usedCombos: string[];
  lastCurveball: string | null;
}

export type MockRecallOutcome = "all-heard" | "missed" | "silent" | "fourth-fail";
export type MockTicketOutcome = "goal-met" | "goal-not-met";
export type MockMicState = "ready" | "ask-permission" | "denied" | "unsupported" | "silent";
export type MockOverlayState =
  | "none"
  | "starting"
  | "making-scene"
  | "thinking"
  | "translating"
  | "checking";
export type MockErrorState =
  | "none"
  | "offline"
  | "server"
  | "slow"
  | "audio-failed"
  | "translation-failed"
  | "rate-limit";

export interface MockFlags {
  recallOutcome: MockRecallOutcome;
  ticketOutcome: MockTicketOutcome;
  micState: MockMicState;
  overlayState: MockOverlayState;
  errorState: MockErrorState;
  audioLoading: boolean;
}
