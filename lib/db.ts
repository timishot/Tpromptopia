import "server-only";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const keep = globalThis as { mongo?: Promise<typeof mongoose> };

export function connect() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  keep.mongo ??= mongoose
    .connect(process.env.MONGODB_URI, { dbName: "share_prompt", serverSelectionTimeoutMS: 5000 })
    .catch((error) => {
      // Forget a failed try, so the next request can start again
      keep.mongo = undefined;
      throw error;
    });
  return keep.mongo;
}

const userSchema = new Schema({
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, maxlength: 40 },
  image: String,
});

const promptSchema = new Schema({
  creator: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  prompt: { type: String, required: true },
  tag: { type: String, required: true },
});

export const User = (mongoose.models.User ?? mongoose.model("User", userSchema)) as Model<InferSchemaType<typeof userSchema>>;
export const Prompt = (mongoose.models.Prompt ?? mongoose.model("Prompt", promptSchema)) as Model<InferSchemaType<typeof promptSchema>>;
