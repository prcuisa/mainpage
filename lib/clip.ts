/**
 * Shortens text for a slide without stopping mid-thought: whole sentences when they fit, else the
 * opening clause (cut at a colon, semicolon, dash or comma), never a word cut in half. An ellipsis
 * is only the last resort, for one long clause with no break in it that is well over the limit.
 */
export function clip(s: string, max: number) {
  s = s.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  // A sentence ends at punctuation followed by a space, so "10.000" or "3.5" stay whole.
  const parts = s.match(/.+?[.!?]+(?=\s|$)\s*/g) ?? [];
  let out = "";
  for (const p of parts) {
    if ((out + p).trim().length > max) break;
    out += p;
  }
  if (out.trim()) return out.trim();
  const head = s.slice(0, max + 1);
  for (const re of [/[:;](?=\s)/g, /\s[—–]\s|\s-\s/g, /,(?=\s)/g]) {
    let cut = -1;
    for (const m of head.matchAll(re)) if (m.index >= max * 0.4 && m.index < max) cut = m.index;
    if (cut > 0) return s.slice(0, cut).trim();
  }
  // One long clause with no break: keep it whole if it is only a little over, rather than cut it.
  if (s.length <= max * 1.25) return s;
  return `${s.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s,;:—–-]+$/, "")}…`;
}
