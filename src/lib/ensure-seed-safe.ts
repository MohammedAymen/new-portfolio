"use client";

/**
 * Client-side seed trigger.
 * Runs once per browser (gated by localStorage). The /api/seed endpoint is a
 * no-op (returns 403) when the database already has an admin user and the
 * caller is not authenticated, so even if the localStorage flag is cleared,
 * repeated calls are harmless — but we skip them to avoid unnecessary network.
 */
export async function ensureSeedSafe(): Promise<void> {
  if (typeof window === "undefined") return;
  if (localStorage.getItem("portfolio-seeded") === "1") return;
  try {
    await fetch("/api/seed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    localStorage.setItem("portfolio-seeded", "1");
  } catch {
    /* ignore — network errors don't matter here, the page still works */
  }
}
