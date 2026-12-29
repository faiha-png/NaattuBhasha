import { NextResponse } from "next/server";
import { getSarvam } from "@/lib/server/sarvam";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof File) || audio.size === 0 || audio.size > 2_000_000) {
      return NextResponse.json({ error: "Invalid audio" }, { status: 400 });
    }

    const result = await getSarvam().speechToText.transcribe({
      file: audio,
      model: "saaras:v4",
      // "transcribe" gives Malayalam script, "translit" gives English letters.
      mode: form.get("mode") === "translit" ? "translit" : "transcribe",
      language_code: "ml-IN",
    });

    return NextResponse.json({ transcript: result.transcript });
  } catch (err) {
    console.error("STT failed", err);
    return NextResponse.json({ error: "STT failed" }, { status: 502 });
  }
}
