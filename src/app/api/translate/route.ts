import { NextResponse } from "next/server";
import { getSarvam } from "@/lib/server/sarvam";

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

    return NextResponse.json({ malayalam: roman.transliterated_text });
  } catch (err) {
    console.error("Translate failed", err);
    return NextResponse.json({ error: "Translate failed" }, { status: 502 });
  }
}
