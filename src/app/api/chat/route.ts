import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

export const maxDuration = 60;

export async function POST(req: Request) {
  let messages: UIMessage[];
  try {
    ({ messages } = await req.json());
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (!Array.isArray(messages)) {
    return new Response("messages must be an array", { status: 400 });
  }

  const allowed = new Set(["user", "assistant"]);
  const valid = messages.every(
    (m): m is UIMessage =>
      typeof m === "object" && m !== null && typeof m.role === "string" && allowed.has(m.role),
  );
  if (!valid) {
    return new Response("Invalid message format", { status: 400 });
  }

  try {
    const result = streamText({
      model: anthropic("claude-sonnet-4-6"),
      system: "You are a helpful assistant.",
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
  } catch {
    return new Response("Chat request failed", { status: 502 });
  }
}
