"use client";

import { Section, SectionHeading } from "./section";
import { useSkills } from "@/lib/api";
import { Code2, Server, Sparkles, Brain, Settings2 } from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  code: Code2,
  server: Server,
  sparkles: Sparkles,
  brain: Brain,
  settings: Settings2,
};

export function Skills() {
  const { data: categories, isLoading } = useSkills();

  return (
    <Section id="skills" className="bg-surface/40">
      <SectionHeading
        eyebrow="Skills"
        title="Tools I reach for."
        description="Grouped by what they do — not by percentage bars. The depth comes from the projects each tool was used in."
      />

      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-44 rounded-xl border border-border bg-card animate-pulse" />
            ))
          : categories?.map((cat) => {
              const Icon = ICONS[cat.icon ?? ""] ?? Code2;
              return (
                <div
                  key={cat.id}
                  className="group rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="font-display font-semibold text-sm leading-tight">{cat.name}</h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center px-2.5 py-1 rounded-md bg-accent border border-border text-xs font-mono text-foreground/90 hover:bg-primary/10 hover:border-primary/30 transition-colors"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
      </div>
    </Section>
  );
}
