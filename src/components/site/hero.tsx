"use client";

import { ArrowRight, FileDown, Github, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/lib/api";
import { cn } from "@/lib/utils";

export function Hero() {
  const { data: profile } = useProfile();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 pb-16 overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 -z-10 bg-grid opacity-60" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-radial-fade" aria-hidden />
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--brand-purple)] opacity-20 blur-3xl" aria-hidden />
      <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[var(--brand-cyan)] opacity-20 blur-3xl" aria-hidden />

      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Text */}
          <div className="lg:col-span-7 animate-fade-up">
            {profile?.availability && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent border border-border text-xs mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--brand-green)] opacity-60 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand-green)]" />
                </span>
                <span className="text-muted-foreground">{profile.availability}</span>
              </div>
            )}

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight">
              {profile?.heroHeadline?.split(",")[0] || "Hello, I'm Mohamed Ayman Salem."}
            </h1>

            <p className="mt-3 font-display text-xl sm:text-2xl lg:text-3xl text-muted-foreground">
              <span className="text-gradient-brand font-semibold">{profile?.title || "Software Engineer | Backend & AI Engineer"}</span>
            </p>

            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground">
              {profile?.heroSubline ||
                "I build software systems that solve real problems — from backend architectures and intelligent applications to AI-powered products. My focus is on writing practical, reliable software and turning complex ideas into working solutions."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => scrollTo("projects")} className="gap-2 group">
                Explore my work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
              {profile?.resumeUrl && (
                <Button size="lg" variant="outline" asChild>
                  <a href={profile.resumeUrl} download className="gap-2">
                    <FileDown className="h-4 w-4" />
                    Download resume
                  </a>
                </Button>
              )}
              <Button size="lg" variant="ghost" onClick={() => scrollTo("contact")} className="gap-2">
                <Mail className="h-4 w-4" />
                Contact
              </Button>
            </div>

            <div className="mt-8 flex items-center gap-3">
              {profile?.github && (
                <a href={profile.github} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="GitHub">
                  <Github className="h-5 w-5" />
                </a>
              )}
              {profile?.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5" />
                </a>
              )}
              {profile?.email && (
                <a href={`mailto:${profile.email}`} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Email">
                  <Mail className="h-5 w-5" />
                </a>
              )}
              {profile?.location && (
                <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">{profile.location}</span>
              )}
            </div>
          </div>

          {/* Portrait */}
          <div className="lg:col-span-5 animate-fade-up" style={{ animationDelay: "120ms" }}>
            <div className="relative mx-auto max-w-sm">
              <div className="absolute -inset-3 bg-gradient-to-tr from-[var(--brand-cyan)] via-[var(--brand-purple)] to-[var(--brand-blue)] opacity-25 blur-2xl rounded-3xl" aria-hidden />
              <div className="relative aspect-square rounded-3xl border border-border bg-card overflow-hidden shadow-card">
                {profile?.profileImage ? (
                  <img src={profile.profileImage} alt={profile.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-accent to-card">
                    <div className="text-center px-6">
                      <div className="font-display text-7xl font-bold text-gradient-brand mb-2">MA</div>
                      <div className="text-sm text-muted-foreground">
                        Replace from <span className="font-mono text-xs">/admin → Profile</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {/* Floating accent chips */}
              <div className="absolute -top-3 -right-3 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border shadow-card text-xs font-mono">
                <span className="h-2 w-2 rounded-full bg-[var(--brand-cyan)]" />
                FastAPI
              </div>
              <div className="absolute -bottom-3 -left-3 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border shadow-card text-xs font-mono">
                <span className="h-2 w-2 rounded-full bg-[var(--brand-purple)]" />
                RAG · LangChain
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
