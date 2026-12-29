# NaattuBhasha (നാട്ടുഭാഷ)

**Your daily rehearsal for real street Malayalam.** A playful conversation simulator that recreates everyday encounters, curveballs included, so your first try isn’t in front of a stranger.

Sarvam Year-End Hackathon · Resolution 04: Learn a New Skill

## Who it’s for
Students and newcomers in Kerala who need to practise actual conversations.

## Brand voice
A cheeky, encouraging local friend. Short lines, plain words, no guilt.

## Features (v1: Malayalam only)
- **Shuffled encounters:** role, goal, person and curveball change.
- **Make your own:** describe a situation you expect to face (labelled as AI-written).
- **Reply help:** a suggested reply in chunks, or say what you mean in English.
- **Fading answer:** the reply disappears and you say it from memory.
- **Heard-words check:** shows which words the app heard. No pronunciation score.
- **Replay and Slow** for every spoken line.
- **Pocket:** learnt and tricky phrases.
- **Ticket stub** for each situation you get through.

## User flow
Landing → Briefing → Listen → Prepare → Recall → Check → Ticket stub → Landing

After a fourth failed try, the scene ends and you land in Pocket. Silent recordings don’t count.

## The encounter deck
S = student on a budget, T = tourist in a rush, N = newcomer.

**Shuffle rules:** pick the person first, then a goal, role and curveball from that row. No full combination repeats until the deck is used up, and no curveball appears twice in a row.

## How the AI fits in
| Moment | Sarvam product | What it does |
|---|---|---|
| Character speaks | Sarvam 105B | Plays the person and suggests a reply |
| Text in English letters | Sarvam Translate (transliterate) | Romanises the Malayalam |
| Audio, Replay, Slow | Bulbul v3 | Voices each line |
| “Say it my way” | Sarvam Translate | Turns English into Malayalam |
| You reply aloud | Saaras v4 | Turns speech into text |
| Scene ends | Sarvam Prism | Checks whether the goal was met |
| Make your own | Sarvam 105B | Writes a new scene |

## Stack
Next.js on Vercel. The API key stays on the server. Pocket is stored in the browser.

## Setup
You need Node.js 20 or later and a [Sarvam API key](https://dashboard.sarvam.ai).

1. Clone the repo and install:
   ```
   git clone https://github.com/faiha-png/NaattuBhasha.git
   cd NaattuBhasha
   npm install
   ```
2. Create a file named `.env.local` in the project folder:
   ```
   SARVAM_API_KEY=your_key_here
   ```
3. Start the app with `npm run dev` and open http://localhost:3000.
4. Allow microphone access when asked.

To deploy, import the repo in Vercel and add `SARVAM_API_KEY` under Environment Variables.

## Not built yet
- Sarvam Prism goal check (the ticket result is sample data)
- "Make your own" scenes (sample data)
