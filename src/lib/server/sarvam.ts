import { SarvamAIClient } from "sarvamai";

export function getSarvam() {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("SARVAM_API_KEY is not set");
  return new SarvamAIClient({ apiSubscriptionKey: key });
}
