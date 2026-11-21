/**
 * Idempotent first-run seeder.
 * If the database has no admin user and no profile, seeds the verified CV data
 * and creates the default admin (admin@portfolio.local / admin123).
 * Safe to import from layout — does nothing if data already exists.
 */
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { seedData } from "@/lib/seed-data";

let seeded = false;

export async function ensureSeed() {
  if (seeded) return;
  if (process.env.SKIP_AUTO_SEED === "1") return;
  const [adminCount, profileCount] = await Promise.all([
    db.adminUser.count(),
    db.profile.count(),
  ]);
  if (adminCount > 0 && profileCount > 0) {
    seeded = true;
    return;
  }

  const passwordHash = await bcrypt.hash("admin123", 10);
  await db.adminUser.upsert({
    where: { email: "admin@portfolio.local" },
    create: { email: "admin@portfolio.local", passwordHash, name: "Administrator" },
    update: {},
  });

  await db.profile.upsert({
    where: { id: "profile" },
    create: { id: "profile", ...seedData.profile },
    update: {},
  });

  await db.siteSetting.upsert({
    where: { id: "site" },
    create: { id: "site", ...seedData.settings },
    update: {},
  });

  if ((await db.project.count()) === 0) {
    for (const p of seedData.projects) await db.project.create({ data: p });
  }
  if ((await db.skillCategory.count()) === 0) {
    for (const c of seedData.skillCategories) await db.skillCategory.create({ data: c });
  }
  if ((await db.experience.count()) === 0) {
    for (const e of seedData.experiences) await db.experience.create({ data: e });
  }
  if ((await db.education.count()) === 0) {
    for (const e of seedData.education) await db.education.create({ data: e });
  }
  if ((await db.certification.count()) === 0) {
    for (const c of seedData.certifications) await db.certification.create({ data: c });
  }
  if ((await db.leadership.count()) === 0) {
    for (const l of seedData.leadership) await db.leadership.create({ data: l });
  }

  seeded = true;
}
