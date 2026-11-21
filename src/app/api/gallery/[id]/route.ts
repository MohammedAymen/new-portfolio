import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  const updated = await db.galleryPhoto.update({
    where: { id },
    data: {
      ...(body.caption !== undefined && { caption: body.caption?.trim() || null }),
      ...(body.description !== undefined && { description: body.description?.trim() || null }),
      ...(body.category !== undefined && { category: body.category }),
      ...(body.order !== undefined && { order: Number(body.order) }),
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const photo = await db.galleryPhoto.findUnique({ where: { id } });
  if (photo) {
    // Best-effort delete the underlying file from storage.
    const { getStorage } = await import("@/lib/storage");
    try {
      await getStorage().delete(photo.imageUrl);
    } catch {
      /* ignore storage delete errors — DB record is the source of truth */
    }
    await db.galleryPhoto.delete({ where: { id } });
  }
  return NextResponse.json({ ok: true });
}
