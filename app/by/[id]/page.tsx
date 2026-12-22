import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Line from "@/components/Line";
import { showTag } from "@/lib/prompt";
import { person } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };
const load = cache(person);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const who = await load((await params).id);
  return who ? { title: `Prompts by ${who.name}` } : {};
}

export default async function Person({ params }: Props) {
  const who = await load((await params).id);
  if (!who) notFound();
  return (
    <div className="page wide">
      <h1>Prompts by {who.name}</h1>
      {who.prompts.length ? (
        <ul className="lines">
          {who.prompts.map((p) => <li key={p.id}><Link href={`/p/${p.id}`}><Line text={p.text} /></Link><p>{showTag(p.tag)}</p></li>)}
        </ul>
      ) : <p>Nothing posted yet.</p>}
    </div>
  );
}
