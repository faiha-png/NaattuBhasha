import type { ConversationTurn, Phrase, Scene, TicketResult } from "./types";

/**
 * Step 1 mock data: ONE compact sample conversation reused across scenes.
 * Lines follow screen-contents.md and design/.
 */
export const SAMPLE_CONVERSATION: ConversationTurn[] = [
  {
    prompt: {
      malayalam: "Entha mone vendathu? Mazha varunnundu, vegam para!",
      meaning: "What do you want, kid? Rain is coming, say it quick!",
    },
    suggestions: [
      {
        id: "sample-chetta-kuda",
        malayalam: "Chetta, oru kuda venam",
        meaning: "Brother, I need an umbrella",
        chunks: [
          { word: "Chetta", meaning: "Brother" },
          { word: "oru", meaning: "an / one" },
          { word: "kuda", meaning: "umbrella" },
          { word: "venam", meaning: "need" },
        ],
      },
      {
        id: "sample-vila-kuraykkan",
        malayalam: "Kurachu vila kuraykkaan pattumo?",
        meaning: "Can you lower the price a little?",
        chunks: [
          { word: "Kurachu", meaning: "a little" },
          { word: "vila", meaning: "price" },
          { word: "kuraykkaan", meaning: "to lower" },
          { word: "pattumo?", meaning: "can you?" },
        ],
      },
      {
        id: "sample-nooru-roopa",
        malayalam: "Ente kayyil nooru roopaye ullu",
        meaning: "I only have 100 rupees",
        chunks: [
          { word: "Ente", meaning: "My" },
          { word: "kayyil", meaning: "in hand" },
          { word: "nooru", meaning: "hundred" },
          { word: "roopaye", meaning: "rupees" },
          { word: "ullu", meaning: "only have" },
        ],
      },
    ],
    heardSample: [
      { word: "Chetta,", meaning: "Brother", heard: true },
      { word: "oru", meaning: "an / one", heard: true },
      { word: "kuda", meaning: "umbrella", heard: true },
      { word: "venam", meaning: "need", heard: false },
    ],
  },
  {
    prompt: {
      malayalam: "Vila kooduthalalla, ente kayyil chillarayum illa!",
      meaning: "The price isn’t high, and I don’t have change either!",
    },
    suggestions: [
      {
        id: "sample-ethra-roopa",
        malayalam: "Ethra roopa aakum?",
        meaning: "How many rupees will it be?",
        chunks: [
          { word: "Ethra", meaning: "How much" },
          { word: "roopa", meaning: "rupees" },
          { word: "aakum?", meaning: "will it be?" },
        ],
      },
      {
        id: "sample-gpay-undo",
        malayalam: "Google Pay undo?",
        meaning: "Do you take Google Pay?",
        chunks: [
          { word: "Google Pay", meaning: "UPI payment" },
          { word: "undo?", meaning: "do you have?" },
        ],
      },
    ],
    heardSample: [
      { word: "Ethra", meaning: "How much", heard: true },
      { word: "roopa", meaning: "rupees", heard: true },
      { word: "aakum?", meaning: "will it be?", heard: false },
    ],
  },
  {
    prompt: {
      malayalam: "Aah, shari. Nooru roopa thaa, eduthoo!",
      meaning: "Ah, alright. Give me 100 rupees, take it!",
    },
    suggestions: [
      {
        id: "sample-nanni",
        malayalam: "Shari chetta, valare nanni!",
        meaning: "Okay brother, thanks a lot!",
        chunks: [
          { word: "Shari", meaning: "Okay" },
          { word: "chetta", meaning: "brother" },
          { word: "valare", meaning: "very much" },
          { word: "nanni", meaning: "thank you" },
        ],
      },
    ],
    heardSample: [
      { word: "Shari", meaning: "Okay", heard: true },
      { word: "chetta,", meaning: "brother", heard: true },
      { word: "valare", meaning: "very much", heard: true },
      { word: "nanni!", meaning: "thank you", heard: false },
    ],
  },
];

export const MOCK_TRANSLATION_SAMPLE = (englishText: string): Phrase => ({
  id: `custom-line-${englishText.trim().toLowerCase().slice(0, 20)}`,
  malayalam: "Oru nimisham, njan paranju tharaam",
  meaning: englishText.trim() || "One minute, I’ll tell you",
  chunks: [
    { word: "Oru", meaning: "One" },
    { word: "nimisham", meaning: "minute" },
    { word: "njan", meaning: "I" },
    { word: "paranju tharaam", meaning: "will tell you" },
  ],
});

export function buildMockTicket(
  scene: Scene,
  goalMet: boolean,
  repliesCount: number,
  phrasesSavedCount: number
): TicketResult {
  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (goalMet) {
    return {
      goalMet: true,
      heading: `You pulled off: ${scene.goal}!`,
      person: `${scene.characterName}, ${scene.person}`,
      curveballBeaten: scene.curveball,
      reactionLine: "“Shari mone, eduthoo!”",
      reactionMeaning: "Alright kid, take it!",
      takeawayPhrase: SAMPLE_CONVERSATION[0].suggestions[0],
      tip: "",
      repliesCount,
      phrasesSavedCount,
      dateLabel: today,
    };
  }

  return {
    goalMet: false,
    heading: "Not this time.",
    person: `${scene.characterName}, ${scene.person}`,
    curveballBeaten: scene.curveball,
    reactionLine: "",
    reactionMeaning: "",
    takeawayPhrase: SAMPLE_CONVERSATION[0].suggestions[1],
    tip: "Start with a quick greeting like “Chetta” and keep your first line short.",
    repliesCount,
    phrasesSavedCount,
    dateLabel: today,
  };
}

export function getMissedWordsAsPhrases(
  words: { word: string; meaning: string; heard: boolean }[]
): Phrase[] {
  return words
    .filter((w) => !w.heard)
    .map((w) => {
      const clean = w.word.replace(/[.,!?]+$/g, "");
      return {
        id: `word-${clean.toLowerCase()}`,
        malayalam: clean,
        meaning: w.meaning,
        chunks: [{ word: clean, meaning: w.meaning }],
      };
    });
}
