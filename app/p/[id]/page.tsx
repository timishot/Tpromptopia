import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Desk from "@/components/Desk";
import { everything } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const entry = (await everything()).find((e) => e.id === id);
  return entry ? { title: entry.text.length > 60 ? `${entry.text.slice(0, 57).trimEnd()}…` : entry.text, description: entry.text } : {};
}

export default async function PromptPage({ params }: Props) {
  const { id } = await params;
  const entries = await everything();
  if (!entries.some((e) => e.id === id)) notFound();
  return <Desk key={id} entries={entries} start={id} />;
}
