/** Appends a recognised phrase to a transcript without losing earlier words or repeating the last phrase. */
export function appendTranscript(base: string, addition: string): string {
  const a = base.trim().replace(/\s+/g, ' ');
  const b = addition.trim().replace(/\s+/g, ' ');
  if (!b) return a;
  if (!a) return b;
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
  if (norm(a).endsWith(norm(b))) return a;
  return `${a} ${b}`;
}
