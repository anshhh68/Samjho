export { POST } from "@/backend/chat/chat-route";

// Answers stream for a few seconds; allow up to a minute on Vercel.
export const maxDuration = 60;
