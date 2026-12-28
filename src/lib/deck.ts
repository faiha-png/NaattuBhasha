import encountersData from "@root/encounters.json";
import type { DeckHistory, EncounterRow, Scene } from "./types";

export const ENCOUNTERS: EncounterRow[] = encountersData as EncounterRow[];

const SAMPLE_NAMES: Record<string, string> = {
  "auto driver": "Biju Chettan",
  shopkeeper: "Rajan Chettan",
  "passer-by": "Anil Chettan",
  "chaya kada owner": "Kuttan Chettan",
  "hostel neighbour": "Arjun",
  "bus conductor": "Suresh Chettan",
  "vegetable seller": "Latha Chechi",
  "photocopy shop operator": "Manoj Chettan",
  tailor: "Ramesh Chettan",
  "phone repair person": "Deepak",
  "bakery worker": "Maya Chechi",
  "station enquiry clerk": "Prakash Sir",
};

export function getComboKey(
  person: string,
  goal: string,
  role: string,
  curveball: string
): string {
  return `${person}|${goal}|${role}|${curveball}`;
}

export function getTotalCombinations(): number {
  return ENCOUNTERS.reduce(
    (sum, row) =>
      sum + row.goals.length * row.roles.length * row.curveballs.length,
    0
  );
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Shuffle rules from README.md:
 * 1. Pick the person first, then a goal, role, and curveball from that row.
 * 2. No full combination repeats until the deck is used up.
 * 3. No curveball appears twice in a row.
 */
export function drawNextScene(history: DeckHistory): {
  scene: Scene;
  nextHistory: DeckHistory;
} {
  const total = getTotalCombinations();
  let usedSet = new Set(history.usedCombos);
  if (usedSet.size >= total) {
    usedSet = new Set();
  }

  const lastCurveball = history.lastCurveball;
  let chosenRow: EncounterRow | null = null;
  let chosenGoal = "";
  let chosenRole = "";
  let chosenCurveball = "";

  // First try random person ordering respecting both rules
  const shuffledRows = [...ENCOUNTERS].sort(() => Math.random() - 0.5);

  outer: for (const row of shuffledRows) {
    const allowedCurveballs = row.curveballs.filter(
      (c) => c !== lastCurveball
    );
    const curveballPool =
      allowedCurveballs.length > 0 ? allowedCurveballs : row.curveballs;

    // Sample all unused combos for this row and pick randomly
    const candidates: Array<{ goal: string; role: string; curveball: string }> =
      [];
    for (const goal of row.goals) {
      for (const role of row.roles) {
        for (const curveball of curveballPool) {
          if (!usedSet.has(getComboKey(row.person, goal, role, curveball))) {
            candidates.push({ goal, role, curveball });
          }
        }
      }
    }

    if (candidates.length > 0) {
      const pick = pickRandom(candidates);
      chosenRow = row;
      chosenGoal = pick.goal;
      chosenRole = pick.role;
      chosenCurveball = pick.curveball;
      break outer;
    }
  }

  // Fallback if only the repeated curveball remained unused
  if (!chosenRow) {
    for (const row of shuffledRows) {
      for (const goal of row.goals) {
        for (const role of row.roles) {
          for (const curveball of row.curveballs) {
            if (!usedSet.has(getComboKey(row.person, goal, role, curveball))) {
              chosenRow = row;
              chosenGoal = goal;
              chosenRole = role;
              chosenCurveball = curveball;
              break;
            }
          }
          if (chosenRow) break;
        }
        if (chosenRow) break;
      }
      if (chosenRow) break;
    }
  }

  // Absolute fallback
  if (!chosenRow) {
    const row = pickRandom(ENCOUNTERS);
    chosenRow = row;
    chosenGoal = pickRandom(row.goals);
    chosenRole = pickRandom(row.roles);
    chosenCurveball = pickRandom(row.curveballs);
  }

  const comboKey = getComboKey(
    chosenRow.person,
    chosenGoal,
    chosenRole,
    chosenCurveball
  );
  usedSet.add(comboKey);

  const scene: Scene = {
    id: comboKey,
    person: chosenRow.person,
    characterName: SAMPLE_NAMES[chosenRow.person] ?? "Chettan",
    temperament: chosenRow.temperament,
    place: chosenRow.place,
    goal: chosenGoal,
    role: chosenRole,
    curveball: chosenCurveball,
  };

  return {
    scene,
    nextHistory: {
      usedCombos: Array.from(usedSet),
      lastCurveball: chosenCurveball,
    },
  };
}

export function createCustomMockScene(promptText: string): Scene {
  const trimmed = promptText.trim();
  return {
    id: `custom-${Date.now()}`,
    person: "shopkeeper",
    characterName: "Rajan Chettan",
    temperament: "friendly",
    place: "local street",
    goal: trimmed.charAt(0).toLowerCase() + trimmed.slice(1),
    role: "newcomer in Kerala",
    curveball: "they only have a minute before heading off",
    isCustom: true,
    customPrompt: trimmed,
  };
}

export function getIndefiniteArticle(phrase: string): "a" | "an" {
  return /^[aeiou]/i.test(phrase.trim()) ? "an" : "a";
}
