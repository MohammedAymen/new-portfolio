import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const profile = await db.profile.findUnique({ where: { id: "profile" } });
  return NextResponse.json(profile);
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const existing = await db.profile.findUnique({ where: { id: "profile" } });

  const data = {
    name: body.name ?? existing?.name ?? "Mohamed Ayman Salem",
    title: body.title ?? existing?.title ?? "Software Engineer | Backend & AI Engineer",
    bio: body.bio ?? existing?.bio ?? "",
    heroHeadline: body.heroHeadline ?? existing?.heroHeadline ?? "",
    heroSubline: body.heroSubline ?? existing?.heroSubline ?? "",
    email: body.email ?? existing?.email ?? "",
    phone: body.phone ?? existing?.phone ?? "",
    linkedin: body.linkedin ?? existing?.linkedin ?? "",
    github: body.github ?? existing?.github ?? "",
    portfolio: body.portfolio ?? existing?.portfolio ?? null,
    profileImage: body.profileImage ?? existing?.profileImage ?? null,
    location: body.location ?? existing?.location ?? null,
    availability: body.availability ?? existing?.availability ?? null,
    resumeUrl: body.resumeUrl ?? existing?.resumeUrl ?? null,
    resumeLabel: body.resumeLabel ?? existing?.resumeLabel ?? null,
  };

  const upserted = await db.profile.upsert({
    where: { id: "profile" },
    create: { id: "profile", ...data },
    update: data,
  });
  return NextResponse.json(upserted);
}
