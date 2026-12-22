/** A prompt is a sentence with gaps. A gap is written [like this]. */
export type Entry = {
  id: string;
  text: string;
  tag: string;
  /** Left out for the prompts the site starts with. */
  by?: { id: string; name: string };
};
export type Part = { text: string } | { blank: string };

export const LONGEST = 600;
const BLANK = /\[([^[\]\n]{1,60})\]/g;

export function split(text: string): Part[] {
  const parts: Part[] = [];
  let at = 0;
  for (const m of text.matchAll(BLANK)) {
    if (m.index > at) parts.push({ text: text.slice(at, m.index) });
    parts.push({ blank: m[1] });
    at = m.index + m[0].length;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}

/** The finished prompt. Gaps nobody filled stay in brackets. */
export function fill(text: string, words: string[]) {
  let i = 0;
  return text.replace(BLANK, (whole) => words[i++]?.trim() || whole);
}

export const tagName = (tag: string) => tag.trim().replace(/^#+/, "").toLowerCase();
export const showTag = (tag: string) => tag && tag[0].toUpperCase() + tag.slice(1);

/** Checks a prompt before it's saved. Runs in the browser for speed and on the server for real. */
export function check(input: { text: unknown; tag: unknown }): { text: string; tag: string } | { error: string } {
  const text = typeof input.text === "string" ? input.text.replace(/\s+/g, " ").trim() : "";
  const tag = typeof input.tag === "string" ? tagName(input.tag) : "";
  if (text.length < 10) return { error: "Write a little more. A prompt needs at least 10 characters." };
  if (text.length > LONGEST) return { error: `That’s ${text.length - LONGEST} characters too long. The most is ${LONGEST}.` };
  if (!tag) return { error: "Add a topic, so people can find it." };
  if (!/^[\p{L}\p{N}][\p{L}\p{N} -]{0,23}$/u.test(tag)) return { error: "Keep the topic to letters and numbers, up to 24 characters." };
  return { text, tag };
}
