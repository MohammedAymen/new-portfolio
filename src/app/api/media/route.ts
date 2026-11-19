import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  getStorage,
  isAllowedImage,
  isAllowedVideo,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  detectFileType,
} from "@/lib/storage";

export async function GET() {
  const assets = await db.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(assets);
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
  const altText = (form.get("altText") as string | null)?.trim() || null;
  const description = (form.get("description") as string | null)?.trim() || null;
  const folder = (form.get("folder") as string | null)?.trim() || "general";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing 'file' field" }, { status: 400 });
  }

  // Validate by both declared MIME and extension — never trust the browser MIME alone.
  const declaredMime = file.type || "application/octet-stream";
  const name = file.name || "upload";
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const mime = inferMime(ext) ?? declaredMime;

  const isImg = isAllowedImage(mime);
  const isVid = isAllowedVideo(mime);
  if (!isImg && !isVid) {
    return NextResponse.json(
      { error: `Unsupported file type. Allowed: jpg, png, webp, mp4, webm. Got ${mime || ext}.` },
      { status: 415 }
    );
  }

  const max = isImg ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (file.size > max) {
    return NextResponse.json(
      { error: `File too large. ${isImg ? "Images" : "Videos"} must be ≤ ${max / (1024 * 1024)}MB. Received ${(file.size / (1024 * 1024)).toFixed(1)}MB.` },
      { status: 413 }
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const storage = getStorage();
  const uploaded = await storage.upload(buf, name, mime);

  let width: number | null = null;
  let height: number | null = null;
  if (isImg) {
    try {
      const sharp = (await import("sharp")).default;
      const meta = await sharp(buf).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      /* sharp failure shouldn't block the upload */
    }
  }

  const asset = await db.mediaAsset.create({
    data: {
      filename: name,
      storagePath: uploaded.storagePath,
      publicUrl: uploaded.publicUrl,
      mimeType: uploaded.mimeType,
      size: uploaded.size,
      width,
      height,
      altText,
      description,
      type: detectFileType(mime),
      folder,
    },
  });

  return NextResponse.json(asset, { status: 201 });
}

function inferMime(ext: string): string | null {
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    mp4: "video/mp4",
    webm: "video/webm",
    mov: "video/quicktime",
  };
  return map[ext] ?? null;
}
