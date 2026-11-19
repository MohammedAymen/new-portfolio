"use client";

import { useMemo, useState } from "react";
import { Section, SectionHeading } from "./section";
import { useProjects } from "@/lib/api";
import { ProjectCard } from "./project-card";
import { ProjectDetail } from "./project-detail";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { ExternalLink, Github, Star } from "lucide-react";

const FILTERS = ["All", "Featured", "AI / ML", "Backend", "Other"] as const;
type Filter = (typeof FILTERS)[number];

export function Projects() {
  const { data: projects, isLoading } = useProjects();
  const [filter, setFilter] = useState<Filter>("All");
  const { activeProjectId, openProject } = useStore();

  const filtered = useMemo(() => {
    const list = projects?.filter((p) => p.status === "published") ?? [];
    if (filter === "All") return list;
    if (filter === "Featured") return list.filter((p) => p.featured);
    return list.filter((p) => p.category === filter);
  }, [projects, filter]);

  const active = filtered.find((p) => p.id === activeProjectId) ?? projects?.find((p) => p.id === activeProjectId);

  return (
    <Section id="projects">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <SectionHeading
          eyebrow="Projects"
          title="Selected work."
          description="Each project links to a detailed write-up with the problem, architecture, and engineering decisions."
        />
        <a
          href="https://github.com/MohammedAymen"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex"
        >
          <Button variant="outline" size="sm" className="gap-1.5">
            <Github className="h-3.5 w-3.5" />
            All repos
            <ExternalLink className="h-3 w-3 opacity-60" />
          </Button>
        </a>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const count =
            f === "All"
              ? projects?.filter((p) => p.status === "published").length ?? 0
              : f === "Featured"
                ? projects?.filter((p) => p.featured && p.status === "published").length ?? 0
                : projects?.filter((p) => p.category === f && p.status === "published").length ?? 0;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                filter === f
                  ? "bg-foreground text-background border-foreground"
                  : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
              )}
            >
              {f}
              <span className={cn("text-[10px] tabular-nums", filter === f ? "text-background/70" : "text-muted-foreground/70")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl border border-border bg-card animate-pulse" />
            ))
          : filtered.map((p, i) => (
              <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                <ProjectCard project={p} onOpen={() => openProject(p.id)} />
              </div>
            ))}
      </div>

      {active && <ProjectDetail project={active} />}
    </Section>
  );
}
