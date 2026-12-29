// Checks which words of the expected line appear in the transcript.
// Spelling varies between speakers and models, so close matches count.
const clean = (s: string) =>
  s.toLowerCase().replace(/[^a-z\u0d00-\u0d7f\s]/g, "").trim();

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

export function heardFlags(expected: string[], transcript: string) {
  const said = clean(transcript).split(/\s+/).filter(Boolean);
  const joined = said.join("");
  return expected.map((word) => {
    const w = clean(word);
    if (!w) return true;
    // Malayalam often runs words together, so also look inside the joined text.
    if (w.length > 2 && joined.includes(w)) return true;
    return said.some((s) => 1 - distance(w, s) / Math.max(w.length, s.length) >= 0.6);
  });
}
