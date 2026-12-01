import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray, stringifyArray } from "@/lib/api-helpers";

export async function GET() {
  const s = await db.siteSetting.findUnique({ where: { id: "site" } });
  if (!s) return NextResponse.json(defaultSettings());
  return NextResponse.json({ ...s, suggestedQuestions: parseJsonArray(s.suggestedQuestions) });
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const existing = await db.siteSetting.findUnique({ where: { id: "site" } });

  const data = {
    chatbotEnabled: body.chatbotEnabled ?? existing?.chatbotEnabled ?? true,
    chatbotEndpoint: body.chatbotEndpoint ?? existing?.chatbotEndpoint ?? defaultSettings().chatbotEndpoint,
    chatbotWelcomeTitle: body.chatbotWelcomeTitle ?? existing?.chatbotWelcomeTitle ?? defaultSettings().chatbotWelcomeTitle,
    chatbotWelcomeBody: body.chatbotWelcomeBody ?? existing?.chatbotWelcomeBody ?? defaultSettings().chatbotWelcomeBody,
    suggestedQuestions: stringifyArray(body.suggestedQuestions ?? parseJsonArray(existing?.suggestedQuestions) ?? defaultSettings().suggestedQuestions),
    defaultTheme: body.defaultTheme ?? existing?.defaultTheme ?? "system",
    seoTitle: body.seoTitle ?? existing?.seoTitle ?? null,
    seoDescription: body.seoDescription ?? existing?.seoDescription ?? null,
    socialImage: body.socialImage ?? existing?.socialImage ?? null,
    footerText: body.footerText ?? existing?.footerText ?? defaultSettings().footerText,
    githubUsername: body.githubUsername ?? existing?.githubUsername ?? "MohammedAymen",
  };

  const upserted = await db.siteSetting.upsert({
    where: { id: "site" },
    create: { id: "site", ...data },
    update: data,
  });
  return NextResponse.json({ ...upserted, suggestedQuestions: parseJsonArray(upserted.suggestedQuestions) });
}

function defaultSettings() {
  return {
    id: "site",
    chatbotEnabled: true,
    chatbotEndpoint: "https://mohamed10ayman24-personal-ai-agent.hf.space/ask",
    chatbotWelcomeTitle: "Hi, I'm Mohamed's AI assistant",
    chatbotWelcomeBody: "Ask me about Mohamed's projects, skills, experience, or engineering decisions.",
    suggestedQuestions: [
      "Tell me about Mohamed.",
      "What are his strongest software engineering skills?",
      "What backend projects has he built?",
      "Explain his RAG architecture.",
      "Tell me about CVMatch.",
      "What is his experience with FastAPI?",
      "Show me his GitHub projects.",
    ],
    defaultTheme: "system",
    seoTitle: null,
    seoDescription: null,
    socialImage: null,
    footerText: "Mohamed Ayman Salem — Software Engineer | Backend & AI Engineer",
    githubUsername: "MohammedAymen",
  };
}
