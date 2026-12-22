"use client";

import { useState } from "react";
import type { Entry } from "@/lib/prompt";
import List from "./List";
import Stage from "./Stage";

/** The big prompt, and every other prompt waiting below it. */
export default function Desk({ entries, start }: { entries: Entry[]; start: string }) {
  const [id, setId] = useState(start);
  const at = Math.max(entries.findIndex((e) => e.id === id), 0);

  const show = (next: Entry) => {
    setId(next.id);
    // The address follows the prompt, so it can be copied and sent to someone
    window.history.replaceState(null, "", `/p/${next.id}`);
  };
  const step = (by: number) => show(entries[(at + by + entries.length) % entries.length]);

  return (
    <>
      <Stage entry={entries[at]} place={`${at + 1} of ${entries.length}`} onStep={step} />
      <List
        entries={entries}
        current={entries[at].id}
        onPick={(entry) => {
          show(entry);
          const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
        }}
      />
    </>
  );
}
