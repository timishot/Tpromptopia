import type { Metadata } from "next";
import { SignIn } from "@/components/Account";
import Composer from "@/components/Composer";
import { me } from "@/lib/auth";
import { starters } from "@/lib/starters";

export const metadata: Metadata = { title: "Write a prompt" };

export default async function Write() {
  if (!(await me())) return <SignIn to="/write" title="Sign in to add a prompt" />;
  return <Composer topics={[...new Set(starters.map((s) => s.tag))]} />;
}
