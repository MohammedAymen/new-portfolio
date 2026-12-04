import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import bcrypt from "bcryptjs";

/**
 * Change the authenticated admin's password.
 *
 * Body: { currentPassword: string, newPassword: string }
 *
 * Security:
 * - Requires a valid admin session (requireAdmin). The session is also
 *   checked for tokenVersion freshness inside requireAdmin, so a session
 *   whose tokenVersion is stale (e.g. another password change happened
 *   elsewhere) is rejected before we even look at the body.
 * - Verifies the current password before allowing the change — a stolen
 *   session alone cannot rotate the password.
 * - Never returns the hash; only success/failure.
 * - New password must be >= 8 and <= 128 characters and differ from the
 *   current one.
 * - On success, performs a single atomic update that both rotates the
 *   password hash AND increments tokenVersion. Incrementing tokenVersion
 *   invalidates every other JWT in flight (different browser, different
 *   device, different serverless instance) because requireAdmin compares
 *   the JWT's frozen tokenVersion against the new DB value and rejects
 *   the request with 401 when they differ. The current session's own JWT
 *   is also technically stale after this point; the client reloads after
 *   1.5s so the user re-authenticates with the new password.
 */
export async function POST(req: NextRequest) {
  let session: Awaited<ReturnType<typeof requireAdmin>>;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const currentPassword = (body.currentPassword ?? "").toString();
  const newPassword = (body.newPassword ?? "").toString();

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { error: "Both current and new password are required." },
      { status: 400 }
    );
  }
  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters." },
      { status: 400 }
    );
  }
  if (newPassword.length > 128) {
    return NextResponse.json(
      { error: "New password is too long (max 128 characters)." },
      { status: 400 }
    );
  }

  const email = session.user?.email;
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = await db.adminUser.findUnique({
    where: { email },
  });
  if (!user) {
    return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
  }

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 403 }
    );
  }

  const sameAsOld = await bcrypt.compare(newPassword, user.passwordHash);
  if (sameAsOld) {
    return NextResponse.json(
      { error: "New password must be different from the current one." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  // Single atomic update: rotate the hash AND bump tokenVersion in the same
  // transaction. This is what invalidates every other session globally —
  // any JWT whose frozen tokenVersion predates this increment will fail the
  // requireAdmin() check on its next protected request.
  await db.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash,
      tokenVersion: { increment: 1 },
    },
  });

  return NextResponse.json({ ok: true });
}
