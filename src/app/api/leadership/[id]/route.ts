import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray, stringifyArray } from "@/lib/api-helpers";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  const updated = await db.leadership.update({
    where: { id },
    data: {
      ...(body.role !== undefined && { role: body.role.trim() }),
      ...(body.organization !== undefined && { organization: body.organization.trim() }),
      ...(body.period !== undefined && { period: body.period.trim() }),
      ...(body.current !== undefined && { current: Boolean(body.current) }),
      ...(body.category !== undefined && { category: body.category.trim() || "leadership" }),
      ...(body.description !== undefined && { description: body.description?.trim() || null }),
      ...(body.bullets !== undefined && { bullets: stringifyArray(body.bullets ?? []) }),
      ...(body.videoUrl !== undefined && { videoUrl: body.videoUrl?.trim() || null }),
      ...(body.galleryCategory !== undefined && { galleryCategory: body.galleryCategory?.trim() || null }),
      ...(body.order !== undefined && { order: Number(body.order) }),
    },
  });
  return NextResponse.json({ ...updated, bullets: parseJsonArray(updated.bullets) });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  await db.leadership.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
