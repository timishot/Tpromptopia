"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { showTag, type Entry } from "@/lib/prompt";
import Line from "./Line";

export default function List({ entries, current, onPick }: { entries: Entry[]; current: string; onPick: (entry: Entry) => void }) {
  const [look, setLook] = useState("");
  const [tag, setTag] = useState("");
  const tags = useMemo(() => {
    const count = new Map<string, number>();
    entries.forEach((e) => count.set(e.tag, (count.get(e.tag) ?? 0) + 1));
    return [...count].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([t]) => t);
  }, [entries]);
  const want = look.trim().replace(/^#/, "").toLowerCase();
  const found = entries.filter((e) => (!tag || e.tag === tag) && (!want || `${e.text} ${e.tag} ${e.by?.name ?? ""}`.toLowerCase().includes(want)));

  return (
    <section className="all" id="all">
      <div className="find">
        <h2>All prompts</h2>
        <label>
          <span className="sr-only">Search prompts, topics or names</span>
          <input type="search" placeholder="Search prompts, topics or names" value={look} onChange={(e) => setLook(e.target.value)} />
        </label>
      </div>
      <div className="tags" role="group" aria-label="Topic">
        {["", ...tags].map((t) => <button key={t} type="button" aria-pressed={t === tag} onClick={() => setTag(t)}>{showTag(t) || "Everything"}</button>)}
      </div>
      <p className="sr-only" role="status">{found.length} prompts</p>
      {found.length ? (
        <ul className="lines">
          {found.map((e) => (
            <li key={e.id} data-on={e.id === current || undefined}>
              <a href={`/p/${e.id}`} onClick={(click) => {
                if (click.metaKey || click.ctrlKey || click.shiftKey) return;
                click.preventDefault();
                onPick(e);
              }}><Line text={e.text} /></a>
              <p>{showTag(e.tag)}{e.by && <>, by <Link href={`/by/${e.by.id}`}>{e.by.name}</Link></>}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="none">Nothing here matches that yet. <Link href="/write">Write the first one</Link>, or <button type="button" onClick={() => { setLook(""); setTag(""); }}>show everything</button>.</p>
      )}
    </section>
  );
}
