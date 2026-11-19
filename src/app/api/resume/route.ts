import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

const MAX_PDF = 8 * 1024 * 1024;

export async function GET() {
  const profile = await db.profile.findUnique({ where: { id: "profile" } });
  return NextResponse.json({
    resumeUrl: profile?.resumeUrl ?? null,
    resumeLabel: profile?.resumeLabel ?? null,
  });
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const form = await req.formData();
  const file = form.get("file");
  const label = (form.get("label") as string | null)?.trim() || "Resume";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing 'file'" }, { status: 400 });
  }
  if (file.size > MAX_PDF) {
    return NextResponse.json({ error: "Resume must be ≤ 8MB." }, { status: 413 });
  }
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  if (ext !== "pdf" && file.type !== "application/pdf") {
    return NextResponse.json({ error: "Resume must be a PDF." }, { status: 415 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const uploaded = await getStorage().upload(buf, file.name || "resume.pdf", "application/pdf");

  const profile = await db.profile.findUnique({ where: { id: "profile" } });
  // Best-effort cleanup of the previous resume file.
  if (profile?.resumeUrl) {
    try {
      await getStorage().delete(profile.resumeUrl);
    } catch {
      /* ignore */
    }
  }

  const updated = await db.profile.upsert({
    where: { id: "profile" },
    create: {
      id: "profile",
      name: "Mohamed Ayman Salem",
      title: "Software Engineer | Backend & AI Engineer",
      bio: "",
      heroHeadline: "",
      heroSubline: "",
      email: "",
      phone: "",
      linkedin: "",
      github: "",
      resumeUrl: uploaded.publicUrl,
      resumeLabel: label,
    },
    update: { resumeUrl: uploaded.publicUrl, resumeLabel: label },
  });
  return NextResponse.json({ resumeUrl: updated.resumeUrl, resumeLabel: updated.resumeLabel });
}
