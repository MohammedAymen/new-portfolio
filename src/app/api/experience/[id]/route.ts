import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray, stringifyArray } from "@/lib/api-helpers";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Ctx) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  const existing = await db.experience.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await db.experience.update({
    where: { id },
    data: {
      role: body.role ?? existing.role,
      organization: body.organization ?? existing.organization,
      period: body.period ?? existing.period,
      current: body.current ?? existing.current,
      description: body.description ?? existing.description,
      bullets: stringifyArray(body.bullets ?? parseJsonArray(existing.bullets)),
      order: body.order ?? existing.order,
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  await db.experience.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
