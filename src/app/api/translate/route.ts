import { NextResponse } from "next/server";
import { z } from "zod";
import { getSarvam } from "@/lib/server/sarvam";

const Chunks = z.object({
  chunks: z.array(z.object({ word: z.string(), meaning: z.string() })),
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

// Word-by-word meanings. An empty list still lets the translation show.
async function getChunks(phrase: string) {
  try {
    const res = await getSarvam().chat.completions({
      model: "sarvam-105b",
      messages: [
        {
          role: "user",
          content: `Split this romanised Malayalam phrase word by word and give each word's English meaning: ${phrase}`,
        },
      ],
      reasoning_effort: null as unknown as undefined,
      temperature: 0,
      response_format: {
        type: "json_schema",
        json_schema: { name: "chunks", schema: z.toJSONSchema(Chunks), strict: true },
      },
    });
    return romanChunks(phrase, Chunks.parse(JSON.parse(res.choices[0]?.message?.content ?? "")).chunks);
  } catch (err) {
    console.error("Chunks failed", err);
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    if (typeof text !== "string" || !text.trim() || text.length > 200) {
      return NextResponse.json({ error: "Invalid text" }, { status: 400 });
    }
    const client = getSarvam();

    const translated = await client.text.translate({
      input: text,
      source_language_code: "en-IN",
      target_language_code: "ml-IN",
      model: "mayura:v1",
      mode: "modern-colloquial",
    });

    const roman = await client.text.transliterate({
      input: translated.translated_text,
      source_language_code: "ml-IN",
      target_language_code: "en-IN",
    });

    const malayalam = roman.transliterated_text;
    return NextResponse.json({
      malayalam,
      script: translated.translated_text,
      chunks: await getChunks(malayalam),
    });
  } catch (err) {
    console.error("Translate failed", err);
    return NextResponse.json({ error: "Translate failed" }, { status: 502 });
  }
}
