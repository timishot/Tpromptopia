"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { erase } from "@/app/actions";
import { showTag, type Entry } from "@/lib/prompt";
import Line from "./Line";

export default function Mine({ prompts }: { prompts: Entry[] }) {
  const [asking, setAsking] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const drop = (id: string) =>
    start(async () => {
      const result = await erase(id).catch(() => ({ error: "That didn’t delete. Check your connection and try again." }));
      setError("error" in result ? result.error : "");
      setAsking("");
    });

  return (
    <>
      <p className="error" role="alert">{error}</p>
      <ul className="lines">
        {prompts.map((p) => (
          <li key={p.id}>
            <Link href={`/p/${p.id}`}><Line text={p.text} /></Link>
            {asking === p.id ? (
              <p className="ask">
                Delete this for good?
                <button type="button" disabled={busy} onClick={() => drop(p.id)}>{busy ? "Deleting" : "Yes, delete"}</button>
                <button type="button" disabled={busy} onClick={() => setAsking("")}>Keep it</button>
              </p>
            ) : (
              <p>{showTag(p.tag)} <Link href={`/write/${p.id}`}>Change</Link><button type="button" onClick={() => setAsking(p.id)}>Delete</button></p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
