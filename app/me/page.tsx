import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@/components/Account";
import Mine from "@/components/Mine";
import { me } from "@/lib/auth";
import { person } from "@/lib/store";

export const metadata: Metadata = { title: "Your prompts", robots: { index: false } };

export default async function Me({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await me();
  if (!user) return <SignIn to="/me" title="Sign in to keep your prompts" failed={!!(await searchParams).error} />;
  const prompts = (await person(user.id))?.prompts ?? [];
  return (
    <div className="page wide">
      <h1>Your prompts</h1>
      {prompts.length ? <Mine prompts={prompts} /> : <p>You haven’t posted anything yet. If you keep typing the same thing into an AI, start with that.</p>}
      <Link className="button" href="/write">Write one</Link>
    </div>
  );
}
