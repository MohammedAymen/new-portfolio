"use client";

import { Section, SectionHeading } from "./section";
import { useEducation, useCertifications } from "@/lib/api";
import { GraduationCap, Award, Medal, Languages } from "lucide-react";
import { Card } from "@/components/ui/card";

const EXTRAS = [
  { icon: Medal, label: "ECPC Problem Solving Contestant", sub: "2021 – 2024" },
  { icon: Languages, label: "Languages", sub: "Arabic (Native) · English (Professional)" },
  { icon: Award, label: "Military Service", sub: "Completed (Apr 2025 – Jun 2026)" },
];

export function Education() {
  const { data: education, isLoading } = useEducation();
  const { data: certs } = useCertifications();

  return (
    <Section id="education">
      <SectionHeading
        eyebrow="Education"
        title="Background & credentials."
        description="Computer Science degree, certifications, and competitive programming record."
      />

      <div className="mt-10 grid lg:grid-cols-2 gap-6">
        {/* Education */}
        <div className="space-y-4">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <GraduationCap className="h-4 w-4" /> Education
          </h3>
          {isLoading
            ? <div className="h-32 rounded-xl border border-border bg-card animate-pulse" />
            : education?.map((e) => (
                <Card key={e.id} className="p-5 shadow-card">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display font-semibold text-base">{e.degree}</h4>
                    {e.grade && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[var(--brand-green)]/10 text-[var(--brand-green)] border border-[var(--brand-green)]/30">
                        {e.grade}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-primary mt-1">{e.institution}</div>
                  <div className="text-xs text-muted-foreground mt-1 font-mono">{e.period}</div>
                  {e.description && <p className="mt-2 text-sm text-muted-foreground">{e.description}</p>}
                </Card>
              ))}
        </div>

        {/* Certifications + extras */}
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Award className="h-4 w-4" /> Certifications
            </h3>
            <div className="space-y-2">
              {certs?.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-card"
                >
                  <Award className="h-4 w-4 text-[var(--brand-purple)] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium leading-tight">{c.name}</div>
                    {c.issuer && <div className="text-xs text-muted-foreground">{c.issuer}</div>}
                  </div>
                  {c.url && (
                    <a href={c.url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                      View
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Additional
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {EXTRAS.map((x) => (
                <div key={x.label} className="rounded-lg border border-border bg-card p-4 shadow-card">
                  <x.icon className="h-4 w-4 text-primary mb-2" />
                  <div className="text-sm font-medium leading-tight">{x.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{x.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
