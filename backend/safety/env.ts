import "server-only";
import { z } from "zod";

/** Treat `KEY=` (empty) in .env files the same as a missing key. */
const optionalKey = z
  .string()
  .optional()
  .transform((value) => (value && value.trim() !== "" ? value.trim() : undefined));

const schema = z.object({
  GROQ_API_KEY: optionalKey,
  GROQ_MODEL_ANALYZE: optionalKey,
  GROQ_MODEL_CHAT: optionalKey,
});

export type ServerEnv = z.infer<typeof schema>;

/** Server-only secrets. Never import this from a "use client" file. */
export function serverEnv(): ServerEnv {
  return schema.parse(process.env);
}
