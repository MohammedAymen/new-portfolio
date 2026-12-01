"use client";

import { useProfile, useSettings } from "@/lib/api";
import { Github, Linkedin, Mail, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-background/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid sm:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center gap-2 font-display font-semibold">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background text-xs font-bold">
                MA
              </span>
              {profile?.name ?? "Mohamed Ayman Salem"}
            </div>
            <p className="mt-2 text-sm text-muted-foreground max-w-xs">
              {profile?.title ?? "Software Engineer | Backend & AI Engineer"}
            </p>
          </div>

          <div className="text-sm">
            <div className="font-medium mb-2">Quick links</div>
            <ul className="space-y-1.5 text-muted-foreground">
              {["projects", "about", "experience", "contact"].map((id) => (
                <li key={id}>
                  <button
                    onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}
                    className="hover:text-foreground transition-colors capitalize"
                  >
                    {id}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-sm">
            <div className="font-medium mb-2">Elsewhere</div>
            <div className="flex items-center gap-2">
              {profile?.github && (
                <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                    <Github className="h-4 w-4" />
                  </Button>
                </a>
              )}
              {profile?.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                    <Linkedin className="h-4 w-4" />
                  </Button>
                </a>
              )}
              {profile?.email && (
                <a href={`mailto:${profile.email}`} aria-label="Email">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                    <Mail className="h-4 w-4" />
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {year} {settings?.footerText ?? profile?.name}. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              Back to top <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
