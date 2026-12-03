import { NextResponse } from "next/server";
import { z } from "zod";

import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { getAssistantReply } from "@/server/services/assistant";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(600),
      }),
    )
    .min(1)
    .max(10),
});

export async function POST(request: Request) {
  const limit = rateLimit(`assistant:${getClientIp(request)}`, {
    limit: 20,
    windowMs: 60_000,
  });

  if (!limit.success) {
    return NextResponse.json(
      { error: "Aria is taking a short break. Try again in a minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Message could not be sent." }, { status: 422 });
  }

  try {
    const reply = await getAssistantReply(parsed.data.messages);
    return NextResponse.json(reply);
  } catch (error) {
    console.error("assistant failed", error);
    return NextResponse.json(
      { error: "Aria couldn't answer that. Please try again." },
      { status: 500 },
    );
  }
}
