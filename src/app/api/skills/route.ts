import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray, stringifyArray } from "@/lib/api-helpers";

export async function GET() {
  const cats = await db.skillCategory.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(
    cats.map((c) => ({ ...c, skills: parseJsonArray(c.skills) }))
  );
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const created = await db.skillCategory.create({
    data: {
      name: body.name?.trim() ?? "New category",
      icon: body.icon?.trim() || null,
      order: Number(body.order ?? 0),
      skills: stringifyArray(body.skills ?? []),
    },
  });
  return NextResponse.json(created, { status: 201 });
}
