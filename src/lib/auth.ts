import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/" },
  providers: [
    CredentialsProvider({
      name: "Admin",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await db.adminUser.findUnique({
          where: { email: credentials.email.toLowerCase() },
        });
        if (!user) return null;
        const ok = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!ok) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          tokenVersion: user.tokenVersion,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        // Freeze the DB tokenVersion into the JWT at login time. requireAdmin()
        // later compares this frozen value against the live DB value to detect
        // sessions that were valid at login but have since been invalidated by
        // a password change.
        token.tokenVersion =
          (user as { tokenVersion?: number }).tokenVersion ?? 0;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        // session.user is typed as the default next-auth Session["user"];
        // we augment it with id and tokenVersion at runtime.
        // @ts-expect-error augment session.user with id from the JWT
        session.user.id = token.id;
        session.user.email = token.email ?? session.user.email;
        // @ts-expect-error expose tokenVersion so requireAdmin() can read it
        session.user.tokenVersion =
          (token.tokenVersion as number | undefined) ?? 0;
      }
      return session;
    },
  },
};

export async function requireAdmin() {
  const { getServerSession } = await import("next-auth");
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    throw new Error("UNAUTHORIZED");
  }
  // Global session invalidation check. The JWT carries the tokenVersion that
  // was current at login time; the database holds the live value. If a password
  // change (or any other bump of tokenVersion) advanced the DB value after this
  // JWT was issued, the two will differ and we reject the request with 401.
  // Backward compatibility: a JWT issued before this field existed has no
  // tokenVersion and is treated as 0, matching the column's default.
  const latest = await db.adminUser.findUnique({
    where: { email: session.user.email },
    select: { tokenVersion: true },
  });
  const jwtVersion =
    (session.user as { tokenVersion?: number }).tokenVersion ?? 0;
  if (!latest || latest.tokenVersion !== jwtVersion) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
