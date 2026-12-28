export interface DoodleAsset {
  src: string;
  alt: string;
  isFallback: boolean;
}

const CHARACTER_DOODLES: Record<string, DoodleAsset> = {
  "auto driver": {
    src: "/images/auto.png",
    alt: "Hand-drawn Kerala auto-rickshaw",
    isFallback: false,
  },
  shopkeeper: {
    src: "/images/person.png",
    alt: "Hand-drawn shopkeeper in a red mundu holding an umbrella",
    isFallback: false,
  },
  "chaya kada owner": {
    src: "/images/shopkeeper.png",
    alt: "Hand-drawn chaya kada owner pouring tea from a kettle",
    isFallback: false,
  },
  "bus conductor": {
    src: "/images/conductor.png",
    alt: "Hand-drawn bus conductor holding tickets with a whistle",
    isFallback: false,
  },
  "hostel neighbour": {
    src: "/images/student.png",
    alt: "Hand-drawn student carrying a backpack and book",
    isFallback: false,
  },
};

export const FALLBACK_DOODLE: DoodleAsset = {
  src: "/images/palm-tree.png",
  alt: "Hand-drawn coconut palm tree",
  isFallback: true,
};

export function getCharacterDoodle(person: string): DoodleAsset {
  return CHARACTER_DOODLES[person.toLowerCase()] ?? FALLBACK_DOODLE;
}

export const STATIC_DOODLES = {
  heroScene: {
    src: "/images/scene.png",
    alt: "Hand-drawn Kerala street scene with chaya-kada, auto-rickshaw, bus, and coconut palms",
  },
  palmTree: {
    src: "/images/palm-tree.png",
    alt: "Hand-drawn coconut palm tree",
  },
  mic: {
    src: "/images/mic.png",
    alt: "Hand-drawn microphone",
  },
  crowTicket: {
    src: "/images/crow-ticket.png",
    alt: "Hand-drawn crow holding a red ticket stub",
  },
  auto: {
    src: "/images/auto.png",
    alt: "Hand-drawn auto-rickshaw driving off",
  },
  umbrella: {
    src: "/images/umbrella.png",
    alt: "Hand-drawn folded umbrella",
  },
  teacup: {
    src: "/images/teacup.png",
    alt: "Hand-drawn glass of chaya",
  },
} as const;
