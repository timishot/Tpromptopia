import "server-only";
import { Types } from "mongoose";
import { unstable_cache } from "next/cache";
import { connect, Prompt, User } from "./db";
import { tagName, type Entry } from "./prompt";
import { starters } from "./starters";

export const PROMPTS = "prompts";
const HOUR = 60 * 60 * 1000;
const PER_HOUR = 20;

type Row = { _id: Types.ObjectId; prompt: string; tag: string; creator: { _id: Types.ObjectId; username: string } | null };

/** Only a name and an id ever leave the database. Emails stay in it. */
const toEntry = (row: Row): Entry[] =>
  row.creator ? [{ id: String(row._id), text: row.prompt, tag: tagName(row.tag), by: { id: String(row.creator._id), name: row.creator.username } }] : [];

async function find(filter: Record<string, unknown>) {
  await connect();
  const rows = await Prompt.find(filter).sort({ _id: -1 }).limit(300).populate("creator", "username").lean<Row[]>();
  return rows.flatMap(toEntry);
}

const posted = unstable_cache(() => find({}), ["posted"], { tags: [PROMPTS], revalidate: 300 });

/** Everything on the site. If the database is away, the starters still work. */
export async function everything(): Promise<Entry[]> {
  try {
    return [...starters, ...(await posted())];
  } catch (error) {
    console.error("Could not read prompts:", error instanceof Error ? error.message : error);
    return starters;
  }
}

export const isId = (id: string) => /^[a-f\d]{24}$/i.test(id);

export async function person(id: string) {
  if (!isId(id)) return null;
  await connect();
  const user = await User.findById(id).select("username").lean();
  return user && { id, name: user.username, prompts: await find({ creator: id }) };
}

export async function create(userId: string, text: string, tag: string) {
  await connect();
  // Ids carry the time they were made, so this counts the last hour
  const since = Types.ObjectId.createFromTime(Math.floor((Date.now() - HOUR) / 1000));
  if ((await Prompt.countDocuments({ creator: userId, _id: { $gt: since } })) >= PER_HOUR) return null;
  const made = await Prompt.create({ creator: userId, prompt: text, tag });
  return String(made._id);
}

// The owner is part of the search, so nobody can change a prompt that isn't theirs
export async function change(userId: string, id: string, text: string, tag: string) {
  await connect();
  return !!(await Prompt.findOneAndUpdate({ _id: id, creator: userId }, { prompt: text, tag }));
}

export async function remove(userId: string, id: string) {
  await connect();
  return !!(await Prompt.findOneAndDelete({ _id: id, creator: userId }));
}

/** Finds the account for a Google email, or makes one. */
export async function account(email: string, name: string, image?: string) {
  await connect();
  const username = name.replace(/\s/g, "").toLowerCase().slice(0, 30) || "someone";
  const user = await User.findOneAndUpdate({ email }, { $setOnInsert: { email, username, image } }, { upsert: true, returnDocument: "after" }).select("username");
  return { id: String(user!._id), name: user!.username };
}
