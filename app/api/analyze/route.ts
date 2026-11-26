export { POST } from "@/backend/explain-document/analyze-route";

// An explanation takes 5–20 seconds; allow up to a minute on Vercel.
export const maxDuration = 60;
