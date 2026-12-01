import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray, stringifyArray } from "@/lib/api-helpers";

export async function GET() {
  const items = await db.leadership.findMany({
    orderBy: [{ current: "desc" }, { order: "asc" }],
  });
  return NextResponse.json(
    items.map((l) => ({ ...l, bullets: parseJsonArray(l.bullets) }))
  );
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const created = await db.leadership.create({
    data: {
      role: body.role?.trim() ?? "",
      organization: body.organization?.trim() ?? "",
      period: body.period?.trim() ?? "",
      current: Boolean(body.current),
      category: body.category?.trim() || "leadership",
      description: body.description?.trim() || null,
      bullets: stringifyArray(body.bullets ?? []),
      videoUrl: body.videoUrl?.trim() || null,
      galleryCategory: body.galleryCategory?.trim() || null,
      order: Number(body.order ?? 0),
    },
  });
  return NextResponse.json(
    { ...created, bullets: parseJsonArray(created.bullets) },
    { status: 201 }
  );
}
