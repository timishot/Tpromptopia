"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { save } from "@/app/actions";
import { check, LONGEST, showTag, split, type Entry } from "@/lib/prompt";
import Line from "./Line";

const DRAFT = "tpromptopia-draft";

export default function Composer({ entry, topics }: { entry?: Entry; topics: string[] }) {
  const [text, setText] = useState(entry?.text ?? "");
  const [tag, setTag] = useState(entry?.tag ?? "");
  const [error, setError] = useState("");
  const [saving, start] = useTransition();
  const area = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const gaps = split(text).filter((p) => "blank" in p).length;

  // A new prompt is kept in this browser until it's posted, so signing in again doesn't lose it
  useEffect(() => {
    if (entry) return;
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT) ?? "null");
      if (typeof draft?.text === "string") setText(draft.text);
      if (typeof draft?.tag === "string") setTag(draft.tag);
    } catch {}
  }, [entry]);
  const keep = (next: { text: string; tag: string }) => {
    setError("");
    if (!entry) try { localStorage.setItem(DRAFT, JSON.stringify(next)); } catch {}
  };

  const makeGap = () => {
    const el = area.current!;
    const { selectionStart: a, selectionEnd: b } = el;
    const picked = text.slice(a, b);
    const inside = picked.trim().replace(/[[\]]/g, "") || "your words";
    const lead = picked.match(/^\s*/)![0], tail = picked.trim() ? picked.match(/\s*$/)![0] : "";
    const next = `${text.slice(0, a)}${lead}[${inside}]${tail}${text.slice(b)}`;
    setText(next);
    keep({ text: next, tag });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + lead.length + 1, a + lead.length + 1 + inside.length);
    });
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const good = check({ text, tag });
    if ("error" in good) return setError(good.error);
    start(async () => {
      const result = await save({ id: entry?.id, ...good }).catch(() => ({ error: "That didn’t save. Check your connection and try again." }));
      if ("error" in result) return setError(result.error);
      try { localStorage.removeItem(DRAFT); } catch {}
      router.push(`/p/${result.id}`);
    });
  };

  return (
    <form className="composer" onSubmit={send}>
      <h1>{entry ? "Change your prompt" : "Write a prompt"}</h1>
      <label className="sr-only" htmlFor="text">Your prompt</label>
      <textarea id="text" ref={area} value={text} rows={4} maxLength={LONGEST + 100} placeholder="Help me write a birthday message for my best friend." onChange={(e) => { setText(e.target.value); keep({ text: e.target.value, tag }); }} />
      <div className="helper">
        <button className="button plain" type="button" onClick={makeGap}>Make a gap</button>
        <p>Select the words other people should change, then press this.</p>
        <p className="count" data-over={text.length > LONGEST || undefined}>{text.length} of {LONGEST}</p>
      </div>
      {gaps > 0 && (
        <div className="look">
          <h2>How it will look</h2>
          <p><Line text={text} /></p>
        </div>
      )}
      <fieldset>
        <legend>Topic</legend>
        <div className="tags">
          {topics.map((t) => <button key={t} type="button" aria-pressed={tag.toLowerCase() === t} onClick={() => { setTag(t); keep({ text, tag: t }); }}>{showTag(t)}</button>)}
          <input aria-label="Or type your own topic" placeholder="Or your own" value={topics.includes(tag) ? "" : tag} maxLength={30} onChange={(e) => { setTag(e.target.value); keep({ text, tag: e.target.value }); }} />
        </div>
      </fieldset>
      <div className="send">
        <button className="button" disabled={saving}>{saving ? "Saving" : entry ? "Save changes" : "Post prompt"}</button>
        <p role="alert">{error}</p>
      </div>
    </form>
  );
}
