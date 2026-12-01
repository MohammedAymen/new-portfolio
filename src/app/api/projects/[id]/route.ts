import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray, stringifyArray } from "@/lib/api-helpers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const p = await db.project.findUnique({ where: { id } });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    ...p,
    technologies: parseJsonArray(p.technologies),
    features: parseJsonArray(p.features),
    galleryImages: parseJsonArray(p.galleryImages),
    videoUrls: parseJsonArray(p.videoUrls),
  });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  const existing = await db.project.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Slug uniqueness check on update
  let slug = existing.slug;
  if (body.slug && body.slug.trim() !== existing.slug) {
    const slugToSet = body.slug.trim() || slugify(body.title ?? existing.title);
    const conflict = await db.project.findUnique({ where: { slug: slugToSet } });
    slug = conflict ? `${slugToSet}-${Date.now().toString(36)}` : slugToSet;
  }

  const updated = await db.project.update({
    where: { id },
    data: {
      title: body.title ?? existing.title,
      slug,
      shortDescription: body.shortDescription ?? existing.shortDescription,
      detailedDescription: body.detailedDescription ?? existing.detailedDescription,
      problem: body.problem ?? existing.problem,
      solution: body.solution ?? existing.solution,
      architecture: body.architecture ?? existing.architecture,
      challenges: body.challenges ?? existing.challenges,
      results: body.results ?? existing.results,
      features: stringifyArray(body.features ?? parseJsonArray(existing.features)),
      technologies: stringifyArray(body.technologies ?? parseJsonArray(existing.technologies)),
      category: body.category ?? existing.category,
      status: body.status ?? existing.status,
      featured: body.featured ?? existing.featured,
      coverImage: body.coverImage ?? existing.coverImage,
      galleryImages: stringifyArray(body.galleryImages ?? parseJsonArray(existing.galleryImages)),
      videoUrls: stringifyArray(body.videoUrls ?? parseJsonArray(existing.videoUrls)),
      demoUrl: body.demoUrl ?? existing.demoUrl,
      githubUrl: body.githubUrl ?? existing.githubUrl,
      docsUrl: body.docsUrl ?? existing.docsUrl,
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
  await db.project.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `project-${Date.now().toString(36)}`;
}
