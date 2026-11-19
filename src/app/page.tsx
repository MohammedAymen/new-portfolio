"use client";

import { useEffect, useState } from "react";
import { SessionProvider } from "next-auth/react";
import { PublicSite } from "@/components/site/public-site";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/api";
import { ensureSeedSafe } from "@/lib/ensure-seed-safe";

export default function Home() {
  return (
    <SessionProvider>
      <PortfolioApp />
    </SessionProvider>
  );
}

function PortfolioApp() {
  const { view } = useStore();
  const { data: session, isLoading } = useSession();
  const [booting, setBooting] = useState(true);

  // Trigger first-run seeding on the client side (the /api/seed endpoint is
  // called only when no admin user exists yet, so this is safe to run on every
  // load — it short-circuits when the DB already has data).
  useEffect(() => {
    ensureSeedSafe().finally(() => setBooting(false));
  }, []);

  if (booting || isLoading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-10 w-10">
            <div className="absolute inset-0 rounded-full border-2 border-border" />
            <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
          <div className="text-xs text-muted-foreground font-mono">Loading portfolio…</div>
        </div>
      </div>
    );
  }

  if (view === "admin") {
    if (!session?.authenticated) return <AdminLogin />;
    return <AdminDashboard />;
  }

  return <PublicSite />;
}
