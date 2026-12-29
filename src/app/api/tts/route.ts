import { NextResponse } from "next/server";
import { getSarvam } from "@/lib/server/sarvam";

export async function POST(req: Request) {
  try {
    const { text, slow } = await req.json();
    if (typeof text !== "string" || !text.trim() || text.length > 300) {
      return NextResponse.json({ error: "Invalid text" }, { status: 400 });
    }
    const client = getSarvam();

    // Romanised text is converted to Malayalam script so it is pronounced properly.
    let spoken = text;
    if (!/[\u0D00-\u0D7F]/.test(text)) {
      const script = await client.text.transliterate({
        input: text,
        source_language_code: "en-IN",
        target_language_code: "ml-IN",
      });
      spoken = script.transliterated_text;
    }

    const speech = await client.textToSpeech.convert({
      text: spoken,
      language_code: "ml-IN",
      model: "bulbul:v3",
      pace: slow ? 0.7 : 1,
    });

    return NextResponse.json({ audio: speech.audios[0] });
  } catch (err) {
    console.error("TTS failed", err);
    return NextResponse.json({ error: "TTS failed" }, { status: 502 });
  }
}
