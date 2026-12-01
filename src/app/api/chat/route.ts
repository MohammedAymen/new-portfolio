import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * Chat proxy.
 *
 * Forwards visitor questions to the existing Personal AI Agent backend
 * (https://mohamed10ayman24-personal-ai-agent.hf.space/ask) with the
 * documented contract: { question, session_id } -> { answer }.
 *
 * Running this server-side:
 *  - Avoids browser CORS restrictions against the HF Space.
 *  - Lets us swap endpoint via admin settings without touching the frontend.
 *  - Allows graceful fallback if the upstream is down (rate limit, sleep).
 */
export async function POST(req: NextRequest) {
  const settings = await db.siteSetting.findUnique({ where: { id: "site" } });
  if (!settings?.chatbotEnabled) {
    return NextResponse.json(
      { error: "Assistant is currently disabled." },
      { status: 503 }
    );
  }
  const endpoint = settings.chatbotEndpoint;
  if (!endpoint) {
    return NextResponse.json({ error: "Assistant endpoint not configured." }, { status: 500 });
  }

  let body: { question?: string; session_id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const question = (body.question ?? "").toString().trim();
  if (!question) {
    return NextResponse.json({ error: "Missing question" }, { status: 400 });
  }
  if (question.length > 1000) {
    return NextResponse.json({ error: "Question too long (max 1000 chars)." }, { status: 413 });
  }

  const session_id = body.session_id?.toString().slice(0, 128) || cryptoRandom();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ question, session_id }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: `Assistant returned status ${upstream.status}. Please try again in a moment.`,
          answer: null,
        },
        { status: 502 }
      );
    }

    // Detect Hugging Face Space cold-start: when the Space is sleeping, HF
    // responds with the homepage HTML (200 OK) instead of the FastAPI JSON.
    // We sniff the content-type and a couple of HTML markers so the user gets
    // an actionable message instead of "no answer".
    const contentType = upstream.headers.get("content-type") ?? "";
    const rawText = await upstream.text();
    if (
      contentType.includes("text/html") ||
      rawText.trimStart().startsWith("<!DOCTYPE html") ||
      rawText.includes("huggingface.co")
    ) {
      return NextResponse.json(
        {
          error:
            "The AI assistant is warming up on Hugging Face Spaces (cold start). It usually takes 20–40 seconds — please retry in a moment.",
          answer: null,
          coldStart: true,
        },
        { status: 503 }
      );
    }

    let data: unknown;
    try {
      data = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        {
          error: "Assistant returned an unexpected response. Please try again.",
          answer: null,
        },
        { status: 502 }
      );
    }
    const answer =
      (data as { answer?: string })?.answer?.toString().trim() ||
      extractAnyString(data) ||
      "";
    if (!answer) {
      return NextResponse.json(
        { error: "Assistant did not return an answer. Try rephrasing your question.", answer: null },
        { status: 502 }
      );
    }
    return NextResponse.json({ answer, session_id });
  } catch (e) {
    clearTimeout(timeout);
    const message =
      e instanceof Error && e.name === "AbortError"
        ? "Assistant took too long to respond. Please try again."
        : "Unable to reach the assistant backend right now. Please try again.";
    return NextResponse.json({ error: message, answer: null }, { status: 504 });
  }
}

function cryptoRandom(): string {
  // session_id stays opaque to the upstream; we just need a stable per-conversation value.
  const arr = new Uint8Array(12);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

function extractAnyString(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  for (const k of ["answer", "response", "text", "message", "content"]) {
    const v = (data as Record<string, unknown>)[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}
