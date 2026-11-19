import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const items = await db.education.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const created = await db.education.create({
    data: {
      institution: body.institution?.trim() ?? "",
      degree: body.degree?.trim() ?? "",
      period: body.period?.trim() ?? "",
      grade: body.grade?.trim() || null,
      description: body.description?.trim() || null,
      order: Number(body.order ?? 0),
    },
  });
  return NextResponse.json(created, { status: 201 });
}
