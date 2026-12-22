import { split } from "@/lib/prompt";

/** A prompt as plain text, with its gaps marked. */
export default function Line({ text }: { text: string }) {
  return split(text).map((part, i) => ("blank" in part ? <mark key={i}>{part.blank}</mark> : part.text));
}
