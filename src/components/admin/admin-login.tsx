"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

export function AdminLogin() {
  const { setView } = useStore();
  const [email, setEmail] = useState("admin@portfolio.local");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!res?.ok) {
        toast.error("Invalid credentials. Default admin: admin@portfolio.local / admin123");
        return;
      }
      toast.success("Signed in");
      // The session query will refresh automatically.
      window.location.reload();
    } catch {
      toast.error("Sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  const seed = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Seed failed");
      toast.success(`Seeded ${data.projects} projects, ${data.skillCategories} skill categories`);
      setTimeout(() => window.location.reload(), 800);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Seed failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-grid">
      <div className="absolute inset-0 -z-10 bg-radial-fade" aria-hidden />
      <Card className="w-full max-w-md p-6 shadow-card">
        <button
          onClick={() => setView("public")}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="h-3 w-3" /> Back to portfolio
        </button>

        <div className="flex items-center gap-2 mb-1">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-foreground text-background">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h1 className="font-display text-lg font-semibold">Admin access</h1>
            <p className="text-xs text-muted-foreground">Sign in to manage the portfolio</p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="admin123 (default)"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            Sign in
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-border text-xs text-muted-foreground space-y-2">
          <p>
            Default admin: <code className="font-mono bg-accent px-1 py-0.5 rounded">admin@portfolio.local</code> / <code className="font-mono bg-accent px-1 py-0.5 rounded">admin123</code>
          </p>
          <p>If the database is empty, sign in will fail. Run the seed first:</p>
          <Button variant="outline" size="sm" className="w-full" onClick={seed} disabled={loading}>
            Seed database with verified CV data
          </Button>
        </div>
      </Card>
    </div>
  );
}
