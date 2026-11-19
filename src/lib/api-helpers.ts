import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export async function adminGuard() {
  try {
    await requireAdmin();
    return null;
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export function parseJsonArray(s: string | null | undefined): string[] {
  if (!s) return [];
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

export function stringifyArray(v: string[]): string {
  return JSON.stringify(v ?? []);
}
