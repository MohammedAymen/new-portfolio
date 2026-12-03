// نقل البيانات من SQLite (db/custom.db) إلى Postgres (Supabase)
// التشغيل:  node migrate-sqlite-to-postgres.mjs        (نقل فعلي)
//           node migrate-sqlite-to-postgres.mjs --dry  (تجربة بدون كتابة)
//           node migrate-sqlite-to-postgres.mjs --clean (يفضّي الجداول في Supabase الأول، ثم ينقل)
import { DatabaseSync } from "node:sqlite";
import { PrismaClient, Prisma } from "@prisma/client";
import fs from "node:fs";

const DRY = process.argv.includes("--dry");
const CLEAN = process.argv.includes("--clean");
const SQLITE_PATH = "db/custom.db";

if (!fs.existsSync(SQLITE_PATH)) {
  console.error(`مش لاقي ${SQLITE_PATH} — شغّل السكربت من أول مجلد المشروع`);
  process.exit(1);
}

const sqlite = new DatabaseSync(SQLITE_PATH, { readOnly: true });
const prisma = new PrismaClient();

// الأنواع اللي محتاجة تحويل (SQLite بيخزن التواريخ أرقام والـ boolean أصفار/آحاد)
const models = Prisma.dmmf.datamodel.models;

function convertRow(model, row) {
  const out = {};
  for (const f of model.fields) {
    if (f.kind !== "scalar" || !(f.name in row)) continue;
    let v = row[f.name];
    if (v === null || v === undefined) { out[f.name] = null; continue; }
    if (f.type === "DateTime") v = new Date(typeof v === "number" ? v : isNaN(Number(v)) ? v : Number(v));
    else if (f.type === "Boolean") v = v === 1 || v === true || v === "1";
    else if (f.type === "Int") v = Number(v);
    else if (f.type === "Float") v = Number(v);
    else if (f.type === "BigInt") v = BigInt(v);
    out[f.name] = v;
  }
  return out;
}

const existing = new Set(
  sqlite.prepare("select name from sqlite_master where type='table'").all().map((r) => r.name)
);

if (CLEAN && !DRY) {
  console.log("⚠️  بفضّي الجداول في Postgres قبل النقل...");
  for (const model of models) {
    const d = prisma[model.name[0].toLowerCase() + model.name.slice(1)];
    const res = await d.deleteMany({});
    console.log(`  - ${model.name}: اتمسح ${res.count}`);
  }
}

let total = 0;
for (const model of models) {
  if (!existing.has(model.name)) { console.log(`- ${model.name}: مش موجود في SQLite، اتخطيته`); continue; }
  const rows = sqlite.prepare(`select * from "${model.name}"`).all().map((r) => convertRow(model, r));
  const delegate = prisma[model.name[0].toLowerCase() + model.name.slice(1)];
  if (!DRY && rows.length) {
    const res = await delegate.createMany({ data: rows, skipDuplicates: true });
    console.log(`✓ ${model.name}: اتنقل ${res.count} من ${rows.length}`);
  } else {
    console.log(`${DRY ? "(تجربة) " : ""}${model.name}: ${rows.length} صف`);
  }
  total += rows.length;
}
console.log(DRY ? `\nتجربة ناجحة، إجمالي ${total} صف جاهز للنقل.` : `\nخلصنا. إجمالي ${total} صف.`);
await prisma.$disconnect();