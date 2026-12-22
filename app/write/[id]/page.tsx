import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignIn } from "@/components/Account";
import Composer from "@/components/Composer";
import { me } from "@/lib/auth";
import { starters } from "@/lib/starters";
import { person } from "@/lib/store";

export const metadata: Metadata = { title: "Change your prompt", robots: { index: false } };

export default async function Change({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await me();
  if (!user) return <SignIn to={`/write/${id}`} title="Sign in to change your prompt" />;
  const entry = (await person(user.id))?.prompts.find((p) => p.id === id);
  if (!entry) notFound();
  return <Composer entry={entry} topics={[...new Set(starters.map((s) => s.tag))]} />;
}
