/**
 * Media storage abstraction.
 *
 * This module is the single entry point for persisting uploaded media in the
 * portfolio. The default `LocalStorageProvider` writes files to the local
 * filesystem under `/public/uploads` (served statically by Next.js). The
 * interface is intentionally compatible with Supabase Storage so a future
 * migration only requires adding a `SupabaseStorageProvider` and selecting it
 * via `STORAGE_PROVIDER=supabase` — no application code changes needed.
 *
 * See README → "Migrating media storage to Supabase" for the swap path.
 */
import { createClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export type StorageProvider = {
  upload(file: Buffer, filename: string, mimeType: string): Promise<UploadedFile>;
  delete(storagePath: string): Promise<void>;
};

export type UploadedFile = {
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  size: number;
};

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const PUBLIC_PREFIX = "/uploads";

class LocalStorageProvider implements StorageProvider {
  private ready = false;

  private async ensure() {
    if (this.ready) return;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    this.ready = true;
  }

  async upload(file: Buffer, filename: string, mimeType: string): Promise<UploadedFile> {
    await this.ensure();
    const ext = path.extname(filename) || extensionForMime(mimeType);
    const id = `${Date.now()}-${randomUUID().slice(0, 8)}`;
    const safeName = `${slugify(path.basename(filename, ext))}-${id}${ext}`;
    const fullPath = path.join(UPLOAD_DIR, safeName);
    await fs.writeFile(fullPath, file);
    return {
      storagePath: path.join(PUBLIC_PREFIX, safeName),
      publicUrl: `${PUBLIC_PREFIX}/${safeName}`,
      mimeType,
      size: file.byteLength,
    };
  }

  async delete(storagePath: string): Promise<void> {
    if (!storagePath.startsWith(PUBLIC_PREFIX)) return;
    const abs = path.join(process.cwd(), "public", storagePath.replace(/^\//, ""));
    try {
      await fs.unlink(abs);
    } catch {
      /* ignore missing files */
    }
  }
}
const BUCKET = "uploads";

class SupabaseStorageProvider implements StorageProvider {
  private client = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

  async upload(file: Buffer, filename: string, mimeType: string): Promise<UploadedFile> {
    const ext = path.extname(filename) || extensionForMime(mimeType);
    const id = `${Date.now()}-${randomUUID().slice(0, 8)}`;
    const safeName = `${slugify(path.basename(filename, ext))}-${id}${ext}`;

    const { error } = await this.client.storage
      .from(BUCKET)
      .upload(safeName, file, { contentType: mimeType, upsert: false });
    if (error) throw new Error(`Supabase upload failed: ${error.message}`);

    const { data } = this.client.storage.from(BUCKET).getPublicUrl(safeName);
    return {
      storagePath: data.publicUrl,
      publicUrl: data.publicUrl,
      mimeType,
      size: file.byteLength,
    };
  }

  async delete(storagePath: string): Promise<void> {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const i = storagePath.indexOf(marker);
    if (i === -1) return; // ملف قديم محلي (/uploads/...) نتجاهله
    const key = decodeURIComponent(storagePath.slice(i + marker.length).split("?")[0]);
    await this.client.storage.from(BUCKET).remove([key]);
  }
}
function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "file";
}

function extensionForMime(mime: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/svg+xml": ".svg",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
    "application/pdf": ".pdf",
  };
  return map[mime] ?? "";
}

function selectProvider(): StorageProvider {
  const name = (process.env.STORAGE_PROVIDER ?? "local").toLowerCase();
  if (name === "supabase") {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    }
    return new SupabaseStorageProvider();
  }
  return new LocalStorageProvider();
}

let cached: StorageProvider | null = null;
export function getStorage(): StorageProvider {
  if (!cached) cached = selectProvider();
  return cached;
}

export const ALLOWED_IMAGE_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_VIDEO_MIME = [
  "video/mp4",
  "video/webm",
] as const;

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024; // 80 MB

export function isAllowedImage(mime: string): boolean {
  return (ALLOWED_IMAGE_MIME as readonly string[]).includes(mime);
}

export function isAllowedVideo(mime: string): boolean {
  return (ALLOWED_VIDEO_MIME as readonly string[]).includes(mime);
}

export function detectFileType(mime: string): "image" | "video" | "other" {
  if (isAllowedImage(mime)) return "image";
  if (isAllowedVideo(mime)) return "video";
  return "other";
}

// SVG is intentionally NOT accepted by default — it must be sanitized server-side
// before storage. We expose a helper for the documented safe-usage path.
export const SVG_MIME = "image/svg+xml";
