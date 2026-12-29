import { NextResponse } from "next/server";
import { z } from "zod";
import { getSarvam } from "@/lib/server/sarvam";

const MAX_TURNS = 4;

const Input = z.object({
  scene: z.object({
    person: z.string().max(60),
    characterName: z.string().max(60),
    temperament: z.string().max(60),
    place: z.string().max(100),
    goal: z.string().max(200),
    role: z.string().max(100),
    curveball: z.string().max(200),
  }),
  history: z
    .array(z.object({ character: z.string().max(600), learner: z.string().max(600) }))
    .max(MAX_TURNS - 1),
});

const Line = z.object({
  script: z.string().min(1).max(600),
  roman: z.string().min(1).max(600),
  meaning: z.string().min(1),
});

const Output = z.object({
  line: Line,
  suggestions: z
    .array(Line.extend({ chunks: z.array(z.object({ word: z.string(), meaning: z.string() })).min(1) }))
    .min(1),
  done: z.boolean().default(false),
});

// If the model returns a word in Malayalam script, use the matching English-letter word.
function romanChunks(roman: string, chunks: { word: string; meaning: string }[]) {
  const words = roman.replace(/[?.!,]/g, "").trim().split(/\s+/);
  return chunks.map((c, i) =>
    /[\u0D00-\u0D7F]/.test(c.word) && words.length === chunks.length
      ? { ...c, word: words[i] }
      : c
  );
}

function systemPrompt(scene: z.infer<typeof Input>["scene"], turn: number) {
  return `You are writing one turn of a spoken Malayalam practice scene set in Kerala.

WHO IS WHO
- You speak only as ${scene.characterName}, the ${scene.person} (${scene.temperament}) at a ${scene.place}.
- The user is the learner, a ${scene.role}.
- The LEARNER's goal is: "${scene.goal}". The goal belongs to the learner, not to you.
- A twist for this scene: "${scene.curveball}".

HOW THE SCENE RUNS
- Line 1: a short natural opener a real ${scene.person} would say, inviting the learner to speak. Do not assume what they want and do not bring in the twist.
- Line 2 onward: first answer exactly what the learner just said, then bring in the twist if it has not happened yet.
- Never ask for something the learner already told you. Never change the topic.
- Keep facts such as prices, places and stop names consistent across lines.

WHEN TO END
- This is line ${turn}. ${MAX_TURNS} is only an upper limit, never a target. Do not stretch the conversation to reach it.
- Once the twist has happened and the goal is met or settled, or the learner accepts ("sheri", "okay", thanks), reply with only a very short closing such as "ശരി" and set "done" to true.
- A closing has no new question, information, advice or small talk.
- Line ${MAX_TURNS} must always close with "done" true.

LANGUAGE
- Casual, grammatical, everyday Kerala Malayalam. As short as a real person would say it, often 1 to 5 words, never more than 12. No extra comments.
- "script" is Malayalam script, "roman" is the same words in English letters, "meaning" is accurate plain English.

SUGGESTIONS
- Give 3 replies the LEARNER could say (under 8 words each).
- Each must directly answer your line and move towards the learner's goal.
- If your line is a closing, suggest only short goodbyes or thanks.
- "chunks" splits the suggestion's "roman" word by word with each meaning.

Before replying, check that your line makes sense for this person, place and goal.
Reply with only this JSON, no markdown:
{"line":{"script":"","roman":"","meaning":""},"suggestions":[{"script":"","roman":"","meaning":"","chunks":[{"word":"","meaning":""}]}],"done":false}`;
}

export async function POST(req: Request) {
  const input = Input.safeParse(await req.json().catch(() => null));
  if (!input.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { scene, history } = input.data;
  const turn = history.length + 1;

  // The conversation so far goes in as plain text. Fake assistant turns made the
  // model copy their shorter shape and drop the suggestions.
  const transcript = history
    .map((h) => `${scene.characterName}: ${h.character}\nLearner: ${h.learner}`)
    .join("\n");
  const messages = [
    { role: "system" as const, content: systemPrompt(scene, turn) },
    {
      role: "user" as const,
      content: transcript
        ? `Conversation so far:\n${transcript}\n\nWrite your next line and 3 suggested replies.`
        : "The learner walks up. Write your first line and 3 suggested replies.",
    },
  ];
  let reason = "unknown";

  // The model can return malformed JSON, so try up to three times.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await getSarvam().chat.completions({
        model: "sarvam-105b",
        messages,
        // null turns reasoning off; the SDK type does not list it.
        reasoning_effort: null as unknown as undefined,
        temperature: 0.3,
        response_format: {
          type: "json_schema",
          json_schema: { name: "turn", schema: z.toJSONSchema(Output), strict: true },
        },
        max_tokens: 2500,
      });
      const text = res.choices[0]?.message?.content ?? "";
      const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
      const out = Output.parse(JSON.parse(json));

      return NextResponse.json({
        prompt: { malayalam: out.line.roman, script: out.line.script, meaning: out.line.meaning },
        suggestions: out.suggestions.slice(0, 3).map((s, i) => ({
          id: `t${turn}-${i}-${Date.now()}`,
          malayalam: s.roman,
          script: s.script,
          meaning: s.meaning,
          chunks: romanChunks(s.roman, s.chunks),
        })),
        done: out.done || turn >= MAX_TURNS,
      });
    } catch (err) {
      console.error("Turn failed", err);
      reason = err instanceof Error ? err.message.slice(0, 200) : String(err);
    }
  }
  return NextResponse.json({ error: "Turn failed", reason }, { status: 502 });
}
