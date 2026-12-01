import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  getStorage,
  isAllowedImage,
  MAX_IMAGE_BYTES,
} from "@/lib/storage";

export async function GET() {
  const photos = await db.galleryPhoto.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] });
  return NextResponse.json(photos);
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.startsWith("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const category = (form.get("category") as string | null)?.trim() || "trosc-leadership";
  const caption = (form.get("caption") as string | null)?.trim() || null;
  const description = (form.get("description") as string | null)?.trim() || null;

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing 'file' field" }, { status: 400 });
  }

  const declaredMime = file.type || "application/octet-stream";
  const name = file.name || "gallery-upload";
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const mime = inferMime(ext) ?? declaredMime;

  if (!isAllowedImage(mime)) {
    return NextResponse.json(
      { error: `Gallery accepts images only (jpg, png, webp). Got ${mime || ext}.` },
      { status: 415 }
    );
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: `Image too large. Must be ≤ 8MB. Received ${(file.size / (1024 * 1024)).toFixed(1)}MB.` },
      { status: 413 }
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const storage = getStorage();
  const uploaded = await storage.upload(buf, name, mime);

  // Place at the end of its category.
  const count = await db.galleryPhoto.count({ where: { category } });
  const photo = await db.galleryPhoto.create({
    data: {
      imageUrl: uploaded.publicUrl,
      caption,
      description,
      category,
      order: count,
    },
  });

  return NextResponse.json(photo, { status: 201 });
}

function inferMime(ext: string): string | null {
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };
  return map[ext] ?? null;
}
