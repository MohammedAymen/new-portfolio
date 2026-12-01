"use client";

import { Section, SectionHeading } from "./section";
import { useExperiences } from "@/lib/api";
import { Briefcase, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Experience() {
  const { data: experiences, isLoading } = useExperiences();
  const items = experiences ?? [];

  return (
    <Section id="experience" className="bg-surface/40">
      <SectionHeading
        eyebrow="Experience"
        title="Where I have worked."
        description="A mix of paid client work, teaching, and volunteer leadership. Each role is editable from the admin dashboard."
      />

      <div className="mt-10 relative">
        {/* Vertical rail */}
        <div className="absolute left-4 top-2 bottom-2 w-px bg-border hidden sm:block" aria-hidden />

        <div className="space-y-8">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 rounded-xl border border-border bg-card animate-pulse" />
              ))
            : items.map((e) => (
                <div key={e.id} className="relative sm:pl-12">
                  {/* Node */}
                  <div className="hidden sm:grid place-items-center absolute left-0 top-1 h-8 w-8 rounded-full bg-card border border-border">
                    <Briefcase className="h-4 w-4 text-primary" />
                  </div>

                  <div className="rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-shadow">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display font-semibold text-base">{e.role}</h3>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-xs font-mono",
                          e.current ? "text-[var(--brand-green)]" : "text-muted-foreground"
                        )}
                      >
                        {e.current && <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-green)] animate-pulse-dot" />}
                        {e.period}
                      </span>
                    </div>
                    <div className="text-sm text-primary mt-0.5 font-medium">{e.organization}</div>
                    {e.description && (
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{e.description}</p>
                    )}
                    {e.bullets.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {e.bullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
                            <ChevronRight className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
        </div>
      </div>
    </Section>
  );
}
