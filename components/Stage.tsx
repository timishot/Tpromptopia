"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { fill, showTag, split, type Entry } from "@/lib/prompt";

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
const key = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

type Spot = { left: number; top: number; width: number; height: number; size: number; key: string; node: HTMLElement };

export default function Stage({ entry, place, onStep }: { entry: Entry; place: string; onStep: (by: number) => void }) {
  const [typed, setTyped] = useState<Record<string, string[]>>({});
  const [note, setNote] = useState("");
  const [moved, setMoved] = useState(false);
  const space = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const loose = useRef<HTMLDivElement>(null);
  const before = useRef<Spot[] | null>(null);
  const copy = useRef<HTMLButtonElement>(null);

  const parts = split(entry.text);
  const gaps = parts.filter((p) => "blank" in p).length;
  const words = typed[entry.id] ?? [];
  const result = fill(entry.text, words);

  /** Sets the prompt as large as the space allows. */
  const fit = useCallback(() => {
    const box = space.current, p = line.current;
    if (!box || !p) return;
    const stage = box.parentElement!;
    stage.style.height = "";
    let low = 18, high = Math.min(box.clientWidth / 6.5, 132);
    for (let i = 0; i < 9; i++) {
      const size = (low + high) / 2;
      p.style.fontSize = `${size}px`;
      if (p.scrollHeight <= box.clientHeight && p.scrollWidth <= box.clientWidth) low = size;
      else high = size;
    }
    p.style.fontSize = `${low}px`;
    // The longest prompts on the smallest screens: make the room taller instead of the words smaller
    const over = p.scrollHeight - box.clientHeight;
    if (over > 0) stage.style.height = `${stage.offsetHeight + over}px`;
  }, []);

  useBefore(fit, [fit, entry.id, result]);
  useEffect(() => {
    const watch = new ResizeObserver(fit);
    watch.observe(space.current!);
    document.fonts.ready.then(fit);
    return () => watch.disconnect();
  }, [fit]);

  const spots = (): Spot[] => {
    const size = parseFloat(line.current!.style.fontSize);
    return [...line.current!.querySelectorAll<HTMLElement>("[data-word]")].map((node) => {
      const { left, top, width, height } = node.getBoundingClientRect();
      return { left, top, width, height, size, key: node.dataset.word!, node };
    });
  };

  const go = (by: number) => {
    before.current = spots();
    setMoved(true);
    setNote("");
    onStep(by);
  };

  // Words both prompts share fly to their new places. The others fall off, and new ones drop in.
  useBefore(() => {
    const old = before.current;
    before.current = null;
    if (!old || !loose.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = loose.current.getBoundingClientRect();
    loose.current.replaceChildren();
    const spare = [...old];
    let late = 0;
    const places = spots();
    const gapTime = Math.min(14, 420 / places.length);
    places.forEach((now) => {
      const i = spare.findIndex((s) => s.key && s.key === now.key);
      if (i >= 0) {
        const [was] = spare.splice(i, 1);
        const scale = was.size / now.size;
        now.node.animate(
          [{ transform: `translate(${was.left - now.left}px, ${was.top - now.top}px) scale(${scale})` }, { transform: "none" }],
          { duration: 720, easing: "cubic-bezier(0.3, 0.9, 0.25, 1)", fill: "backwards" }
        );
      } else {
        now.node.animate(
          [{ transform: `translateY(${-(now.top - stage.top) - now.height * 1.5}px) rotate(${(late % 3) * 5 - 5}deg)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }],
          { duration: 600, delay: 260 + late++ * gapTime, easing: "cubic-bezier(0.25, 0.9, 0.3, 1.08)", fill: "backwards" }
        );
      }
    });
    spare.forEach((was, i) => {
      const ghost = document.createElement("span");
      ghost.textContent = was.node.dataset.said ?? "";
      ghost.className = was.node.classList.contains("gap") ? "ghost gap" : "ghost";
      ghost.style.cssText = `left:${was.left - stage.left}px;top:${was.top - stage.top}px;font-size:${was.size}px;width:${was.width + 1}px`;
      loose.current!.append(ghost);
      ghost
        .animate([{ transform: "none" }, { transform: `translateY(${stage.height - (was.top - stage.top) + 80}px) rotate(${(i % 5) * 9 - 18}deg)` }], { duration: 460 + (i % 4) * 60, delay: (i % 7) * 18, easing: "cubic-bezier(0.55, 0, 0.9, 0.5)", fill: "both" })
        .finished.then(() => ghost.remove(), () => ghost.remove());
    });
  }, [entry.id]);

  const type = (i: number, value: string) => {
    setNote("");
    setTyped((all) => {
      const mine = [...(all[entry.id] ?? [])];
      mine[i] = value;
      return { ...all, [entry.id]: mine };
    });
  };

  const take = async () => {
    const left = split(result).filter((p) => "blank" in p).length;
    try {
      await navigator.clipboard.writeText(result);
      setNote(left ? `Copied, with ${left} ${left === 1 ? "gap" : "gaps"} still to fill.` : "Copied. Paste it into any AI chat.");
    } catch {
      setNote("Your browser blocked copying. Select the text and copy it instead.");
    }
  };

  let gap = -1;
  let order = 0;
  const wait = Math.min(18, 540 / entry.text.split(" ").length);
  const word = (text: string, id: string) => (
    <span className="word" key={id} data-word={key(text)} data-said={text} style={{ "--i": order++ } as React.CSSProperties}>{text}</span>
  );
  /** Punctuation right after a gap, which has to stay on the same line as it. */
  const tail = (i: number) => {
    const next = parts[i + 1];
    return next && "text" in next ? next.text.match(/^\S+/)?.[0] ?? "" : "";
  };
  return (
    <section className="stage" aria-label="Prompt">
      <h1>Prompts for AI, with gaps for your own words.</h1>
      <div className="space" ref={space}>
        <p className="line" ref={line} data-first={!moved || undefined} style={{ "--wait": `${wait}ms`, fontSize: `clamp(1.6rem, ${(78 / Math.sqrt(entry.text.length)).toFixed(2)}vw, 8rem)` } as React.CSSProperties}>
          {parts.map((part, i) => {
            if ("blank" in part) {
              const n = ++gap;
              const said = words[n] || part.blank;
              const after = tail(i);
              return (
                <span className="hold" key={`${entry.id}-${i}`}>
                <span className="gap" data-word={key(part.blank)} data-said={said} data-full={!!words[n]?.trim() || undefined} style={{ "--i": order++ } as React.CSSProperties}>
                  <span aria-hidden="true">{said}</span>
                  <textarea
                    rows={1}
                    aria-label={part.blank}
                    placeholder={part.blank}
                    value={words[n] ?? ""}
                    maxLength={300}
                    autoComplete="off"
                    enterKeyHint={n === gaps - 1 ? "done" : "next"}
                    onChange={(e) => type(n, e.target.value.replace(/\n/g, " "))}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                      e.preventDefault();
                      const all = line.current!.querySelectorAll("textarea");
                      (all[n + 1] ?? copy.current)?.focus();
                    }}
                  />
                </span>
                {after && word(after, "after")}
                </span>
              );
            }
            return part.text.slice(i ? tail(i - 1).length : 0).split(/(\s+)/).map((piece, w) => (piece.trim() ? word(piece, `${entry.id}-${i}-${w}`) : piece));
          })}
        </p>
        <div className="loose" ref={loose} aria-hidden="true" />
      </div>
      <div className="controls">
        <div className="use">
          <button className="button" type="button" ref={copy} onClick={take}>Copy prompt</button>
          <a className="button plain" href={`https://claude.ai/new?q=${encodeURIComponent(result)}`} target="_blank" rel="noreferrer">Open in Claude</a>
          <a className="button plain" href={`https://chatgpt.com/?q=${encodeURIComponent(result)}`} target="_blank" rel="noreferrer">Open in ChatGPT</a>
        </div>
        <p className="note" role="status">{note}</p>
        <div className="turn">
          <p>{showTag(entry.tag)}{entry.by && <>, by <Link href={`/by/${entry.by.id}`}>{entry.by.name}</Link></>}<span>{place}</span></p>
          <button className="button plain" type="button" onClick={() => go(-1)}>Back</button>
          <button className="button" type="button" onClick={() => go(1)}>Next prompt</button>
        </div>
      </div>
    </section>
  );
}
