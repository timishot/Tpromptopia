"use server";

import { updateTag } from "next/cache";
import { me } from "@/lib/auth";
import { check } from "@/lib/prompt";
import { change, create, isId, PROMPTS, remove } from "@/lib/store";

export type Result = { id: string } | { error: string };

const SIGNED_OUT = "You’ve been signed out. Sign in again and your words will still be here.";
const FAILED = "That didn’t save. Check your connection and try again.";

/** Adds a prompt, or changes one of yours when it comes with an id. */
export async function save(input: { id?: string; text: string; tag: string }): Promise<Result> {
  const user = await me();
  if (!user) return { error: SIGNED_OUT };
  const good = check(input ?? {});
  if ("error" in good) return good;
  try {
    let id: string | null;
    if (input.id !== undefined) {
      if (typeof input.id !== "string" || !isId(input.id) || !(await change(user.id, input.id, good.text, good.tag))) return { error: "You can only change your own prompts." };
      id = input.id;
    } else {
      id = await create(user.id, good.text, good.tag);
      if (!id) return { error: "That’s a lot of prompts in one hour. Try again a bit later." };
    }
    updateTag(PROMPTS);
    return { id };
  } catch (error) {
    console.error("Could not save:", error instanceof Error ? error.message : error);
    return { error: FAILED };
  }
}

export async function erase(id: string): Promise<Result> {
  const user = await me();
  if (!user) return { error: SIGNED_OUT };
  try {
    if (typeof id !== "string" || !isId(id) || !(await remove(user.id, id))) return { error: "You can only delete your own prompts." };
    updateTag(PROMPTS);
    return { id };
  } catch (error) {
    console.error("Could not delete:", error instanceof Error ? error.message : error);
    return { error: "That didn’t delete. Check your connection and try again." };
  }
}
