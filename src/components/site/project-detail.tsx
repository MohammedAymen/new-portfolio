"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useStore } from "@/lib/store";
import {
  Github,
  ExternalLink,
  BookOpen,
  ListChecks,
  Cpu,
  Lightbulb,
  Target,
  CheckCircle2,
  ArrowRight,
  PlayCircle,
  Star,
} from "lucide-react";
import type { Project } from "@/lib/types";

export function ProjectDetail({ project }: { project: Project }) {
  const { activeProjectId, closeProject } = useStore();
  const open = activeProjectId === project.id;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && closeProject()}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] p-0 gap-0 overflow-hidden">
        {/* Header / cover */}
        <div className="relative aspect-[16/7] bg-gradient-to-br from-accent via-card to-accent/60 border-b border-border overflow-hidden">
          {project.coverImage ? (
            <img src={project.coverImage} alt={project.title} className="h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className="font-display text-5xl font-bold text-gradient-brand opacity-80">{project.title.slice(0, 2).toUpperCase()}</div>
                <p className="mt-2 text-xs font-mono text-muted-foreground uppercase tracking-widest">{project.category}</p>
              </div>
            </div>
          )}
          {project.featured && (
            <div className="absolute top-4 left-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-background/85 backdrop-blur text-xs border border-border">
              <Star className="h-3 w-3 fill-[var(--brand-blue)] text-[var(--brand-blue)]" />
              Featured
            </div>
          )}
        </div>

        <DialogHeader className="p-6 pb-2">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="font-mono text-xs">{project.category}</Badge>
            <Badge variant="secondary" className="font-mono text-xs">{project.status}</Badge>
          </div>
          <DialogTitle className="font-display text-2xl sm:text-3xl tracking-tight">{project.title}</DialogTitle>
          <DialogDescription className="mt-2 text-base text-muted-foreground leading-relaxed">
            {project.shortDescription}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-22rem)] px-6">
          <div className="pb-8 pt-4 space-y-8">
            {/* Action buttons */}
            <div className="flex flex-wrap gap-2">
              {project.githubUrl && (
                <Button asChild size="sm" variant="outline" className="gap-1.5">
                  <a href={project.githubUrl} target="_blank" rel="noreferrer">
                    <Github className="h-3.5 w-3.5" /> Repository <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </Button>
              )}
              {project.demoUrl && (
                <Button asChild size="sm" className="gap-1.5">
                  <a href={project.demoUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" /> Live demo
                  </a>
                </Button>
              )}
              {project.docsUrl && (
                <Button asChild size="sm" variant="ghost" className="gap-1.5">
                  <a href={project.docsUrl} target="_blank" rel="noreferrer">
                    <BookOpen className="h-3.5 w-3.5" /> Documentation
                  </a>
                </Button>
              )}
            </div>

            {/* Overview */}
            <Section title="Overview" icon={BookOpen}>
              <p className="text-sm leading-relaxed text-foreground/90">{project.detailedDescription}</p>
            </Section>

            {/* Problem / Solution */}
            {(project.problem || project.solution) && (
              <div className="grid sm:grid-cols-2 gap-4">
                {project.problem && (
                  <Section title="Problem" icon={Target}>
                    <p className="text-sm leading-relaxed text-muted-foreground">{project.problem}</p>
                  </Section>
                )}
                {project.solution && (
                  <Section title="Solution" icon={Lightbulb}>
                    <p className="text-sm leading-relaxed text-muted-foreground">{project.solution}</p>
                  </Section>
                )}
              </div>
            )}

            {/* Features */}
            {project.features.length > 0 && (
              <Section title="Main features" icon={ListChecks}>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                  {project.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
                      <CheckCircle2 className="h-4 w-4 text-[var(--brand-green)] mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {/* Architecture */}
            {project.architecture && (
              <Section title="Technical architecture" icon={Cpu}>
                <div className="rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-muted-foreground font-mono">
                  {project.architecture}
                </div>
              </Section>
            )}

            {/* Challenges */}
            {project.challenges && (
              <Section title="Engineering challenges" icon={Lightbulb}>
                <p className="text-sm leading-relaxed text-muted-foreground">{project.challenges}</p>
              </Section>
            )}

            {/* Results */}
            {project.results && (
              <Section title="Results" icon={CheckCircle2}>
                <p className="text-sm leading-relaxed text-foreground/90">{project.results}</p>
              </Section>
            )}

            {/* Technologies */}
            <Section title="Technologies used" icon={Cpu}>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.map((t) => (
                  <Badge key={t} variant="secondary" className="font-mono text-xs px-2.5 py-1">
                    {t}
                  </Badge>
                ))}
              </div>
            </Section>

            {/* Gallery */}
            {project.galleryImages.length > 0 && (
              <Section title="Gallery" icon={BookOpen}>
                <div className="grid sm:grid-cols-2 gap-3">
                  {project.galleryImages.map((img, i) => (
                    <img key={i} src={img} alt={`${project.title} screenshot ${i + 1}`} className="rounded-lg border border-border w-full" />
                  ))}
                </div>
              </Section>
            )}

            {/* Videos */}
            {project.videoUrls.length > 0 && (
              <Section title="Video" icon={PlayCircle}>
                <div className="grid gap-3">
                  {project.videoUrls.map((url, i) => (
                    <div key={i}>
                      {isYouTube(url) ? (
                        <div className="aspect-video rounded-lg overflow-hidden border border-border">
                          <iframe
                            src={embedYouTube(url)}
                            title={`Video ${i + 1}`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                            loading="lazy"
                          />
                        </div>
                      ) : (
                        <video src={url} controls className="w-full rounded-lg border border-border" preload="metadata" />
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            <Separator />

            {/* Footer links */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-muted-foreground font-mono">
                Created {new Date(project.createdAt).toLocaleDateString()} · Updated {new Date(project.updatedAt).toLocaleDateString()}
              </span>
              {project.githubUrl && (
                <Button asChild variant="ghost" size="sm" className="gap-1.5">
                  <a href={project.githubUrl} target="_blank" rel="noreferrer">
                    View on GitHub <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function isYouTube(url: string): boolean {
  return /(?:youtube\.com\/watch\?v=|youtu\.be\/)/i.test(url);
}

function embedYouTube(url: string): string {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/i);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}
