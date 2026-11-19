"use client";

import { ArrowUpRight, Github, Star, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <Card
      onClick={onOpen}
      className={cn(
        "group relative overflow-hidden cursor-pointer rounded-2xl border border-border bg-card p-0 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all duration-300"
      )}
    >
      {/* Cover */}
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-accent via-card to-accent/60 border-b border-border">
        {project.coverImage ? (
          <img src={project.coverImage} alt={project.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="font-display text-3xl font-bold text-gradient-brand opacity-70 group-hover:opacity-100 transition-opacity">
              {initials(project.title)}
            </div>
          </div>
        )}
        {project.featured && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/80 backdrop-blur text-[10px] font-mono border border-border">
            <Star className="h-2.5 w-2.5 fill-[var(--brand-blue)] text-[var(--brand-blue)]" />
            Featured
          </div>
        )}
        <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/80 backdrop-blur text-[10px] font-mono border border-border">
          {project.category}
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold leading-tight group-hover:text-primary transition-colors">
            {project.title}
          </h3>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
        </div>

        <p className="mt-2 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {project.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 4).map((t) => (
            <Badge key={t} variant="secondary" className="font-mono text-[10px] px-2 py-0.5">
              {t}
            </Badge>
          ))}
          {project.technologies.length > 4 && (
            <Badge variant="outline" className="font-mono text-[10px] px-2 py-0.5">
              +{project.technologies.length - 4}
            </Badge>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-border flex items-center gap-3 text-xs text-muted-foreground">
          {project.githubUrl && (
            <span className="inline-flex items-center gap-1">
              <Github className="h-3 w-3" /> Code
            </span>
          )}
          {project.demoUrl && (
            <span className="inline-flex items-center gap-1">
              <ExternalLink className="h-3 w-3" /> Demo
            </span>
          )}
          <span className="ml-auto">View details →</span>
        </div>
      </div>
    </Card>
  );
}

function initials(title: string): string {
  const words = title.replace(/[^\w\s]/g, "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
