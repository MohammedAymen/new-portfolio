"use client";

import { useEffect, useState } from "react";
import { Github, Linkedin, Mail, Phone, Menu, X, ShieldCheck, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { useProfile, useSession, useSettings } from "@/lib/api";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "leadership", label: "Leadership" },
  { id: "contact", label: "Contact" },
];

export function Navbar() {
  const { data: profile } = useProfile();
  const { data: session } = useSession();
  const { data: settings } = useSettings();
  const { setView, view, mobileNavOpen, setMobileNavOpen } = useStore();
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    NAV_ITEMS.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [view]);

  const scrollTo = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-40 transition-all duration-300",
        scrolled ? "glass-nav border-b border-nav-border" : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => scrollTo("home")}
            className="group flex items-center gap-2 font-display font-semibold tracking-tight"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-foreground text-background text-sm font-bold">
              MA
            </span>
            <span className="hidden sm:block text-sm">
              Mohamed<span className="text-muted-foreground"> Ayman</span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollTo(n.id)}
                className={cn(
                  "relative px-3 py-2 text-sm transition-colors rounded-md",
                  active === n.id
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {n.label}
                {active === n.id && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary" />
                )}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            {settings?.githubUsername && (
              <a
                href={profile?.github ?? `https://github.com/${settings.githubUsername}`}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex"
              >
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full" aria-label="GitHub">
                  <Github className="h-4 w-4" />
                </Button>
              </a>
            )}
            {profile?.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hidden sm:inline-flex">
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full" aria-label="LinkedIn">
                  <Linkedin className="h-4 w-4" />
                </Button>
              </a>
            )}

            <ThemeToggle />

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden h-9 w-9 rounded-full"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label="Menu"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>

            {session?.authenticated ? (
              <Button
                size="sm"
                variant={view === "admin" ? "default" : "outline"}
                onClick={() => setView(view === "admin" ? "public" : "admin")}
                className="gap-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {view === "admin" ? "Exit admin" : "Dashboard"}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setView("admin")}
                className="gap-1.5 text-muted-foreground"
                title="Admin access"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Admin</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileNavOpen && (
        <div className="md:hidden border-t border-nav-border bg-background animate-fade-in">
          <nav className="mx-auto max-w-7xl px-4 py-3 grid gap-1">
            {NAV_ITEMS.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollTo(n.id)}
                className={cn(
                  "text-left px-3 py-2.5 text-sm rounded-md",
                  active === n.id ? "bg-accent text-foreground" : "text-muted-foreground"
                )}
              >
                {n.label}
              </button>
            ))}
            <div className="flex items-center gap-2 pt-2 mt-1 border-t border-border">
              {profile?.email && (
                <a href={`mailto:${profile.email}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </Button>
                </a>
              )}
              {profile?.phone && (
                <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </Button>
                </a>
              )}
            </div>
            {profile?.resumeUrl && (
              <a href={profile.resumeUrl} download className="block pt-2">
                <Button size="sm" variant="secondary" className="w-full gap-1.5">
                  <FileDown className="h-3.5 w-3.5" /> Download resume
                </Button>
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
