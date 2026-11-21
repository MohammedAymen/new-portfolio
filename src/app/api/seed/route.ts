import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { seedData } from "@/lib/seed-data";

export async function POST(req: NextRequest) {
  // Allow seeding only when no admin user exists yet (first-run setup), OR
  // when an authenticated admin explicitly requests a re-seed.
  const adminCount = await db.adminUser.count();
  if (adminCount > 0) {
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Database already seeded. Sign in as admin to re-seed." },
        { status: 403 }
      );
    }
  }

  // Accept optional admin credentials from the body for first-run setup.
  let adminEmail = "admin@portfolio.local";
  let adminPassword = "admin123";
  let adminName = "Administrator";
  try {
    const body = await req.json();
    if (body.adminEmail) adminEmail = String(body.adminEmail);
    if (body.adminPassword) adminPassword = String(body.adminPassword);
    if (body.adminName) adminName = String(body.adminName);
  } catch {
    /* use defaults */
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await db.adminUser.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, passwordHash, name: adminName },
    update: { passwordHash, name: adminName },
  });

  await db.profile.upsert({
    where: { id: "profile" },
    create: { id: "profile", ...seedData.profile },
    update: { ...seedData.profile },
  });

  await db.siteSetting.upsert({
    where: { id: "site" },
    create: { id: "site", ...seedData.settings },
    update: { ...seedData.settings },
  });

  // Projects — wipe & reseed (only meaningful on first run / explicit re-seed).
  await db.project.deleteMany();
  for (const p of seedData.projects) {
    await db.project.create({ data: p });
  }

  await db.skillCategory.deleteMany();
  for (const c of seedData.skillCategories) {
    await db.skillCategory.create({ data: c });
  }

  await db.experience.deleteMany();
  for (const e of seedData.experiences) {
    await db.experience.create({ data: e });
  }

  await db.education.deleteMany();
  for (const e of seedData.education) {
    await db.education.create({ data: e });
  }

  await db.certification.deleteMany();
  for (const c of seedData.certifications) {
    await db.certification.create({ data: c });
  }

  // Leadership (TROSC + ECPC) — only seed if empty, so admin edits persist.
  if ((await db.leadership.count()) === 0) {
    for (const l of seedData.leadership) {
      await db.leadership.create({ data: l });
    }
  }

  return NextResponse.json({
    ok: true,
    adminEmail,
    projects: seedData.projects.length,
    skillCategories: seedData.skillCategories.length,
    experiences: seedData.experiences.length,
    leadership: seedData.leadership.length,
    education: seedData.education.length,
    certifications: seedData.certifications.length,
  });
}
