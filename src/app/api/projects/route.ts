import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray, stringifyArray } from "@/lib/api-helpers";

export async function GET() {
  const projects = await db.project.findMany({
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(
    projects.map((p) => ({
      ...p,
      technologies: parseJsonArray(p.technologies),
      features: parseJsonArray(p.features),
      galleryImages: parseJsonArray(p.galleryImages),
      videoUrls: parseJsonArray(p.videoUrls),
    }))
  );
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const slug = body.slug?.trim() || slugify(body.title);
  const existing = await db.project.findUnique({ where: { slug } });
  const finalSlug = existing ? `${slug}-${Date.now().toString(36)}` : slug;

  const created = await db.project.create({
    data: {
      title: body.title?.trim() ?? "Untitled project",
      slug: finalSlug,
      shortDescription: body.shortDescription?.trim() ?? "",
      detailedDescription: body.detailedDescription?.trim() ?? "",
      problem: body.problem?.trim() || null,
      solution: body.solution?.trim() || null,
      architecture: body.architecture?.trim() || null,
      challenges: body.challenges?.trim() || null,
      results: body.results?.trim() || null,
      features: stringifyArray(body.features ?? []),
      technologies: stringifyArray(body.technologies ?? []),
      category: body.category?.trim() ?? "Other",
      status: body.status ?? "published",
      featured: Boolean(body.featured),
      coverImage: body.coverImage?.trim() || null,
      galleryImages: stringifyArray(body.galleryImages ?? []),
      videoUrls: stringifyArray(body.videoUrls ?? []),
      demoUrl: body.demoUrl?.trim() || null,
      githubUrl: body.githubUrl?.trim() || null,
      docsUrl: body.docsUrl?.trim() || null,
      order: Number(body.order ?? 0),
    },
  });
  return NextResponse.json(created, { status: 201 });
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `project-${Date.now().toString(36)}`;
}
