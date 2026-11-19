import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const asset = await db.mediaAsset.findUnique({ where: { id } });
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Best-effort delete from storage; always delete the metadata row.
  try {
    await getStorage().delete(asset.storagePath);
  } catch {
    /* ignore storage errors, still remove DB row */
  }
  await db.mediaAsset.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  const updated = await db.mediaAsset.update({
    where: { id },
    data: {
      altText: body.altText ?? undefined,
      description: body.description ?? undefined,
      folder: body.folder ?? undefined,
    },
  });
  return NextResponse.json(updated);
}
