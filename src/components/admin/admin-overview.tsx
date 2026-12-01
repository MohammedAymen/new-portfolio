"use client";

import { Card } from "@/components/ui/card";
import { useProjects, useMedia, useSkills, useExperiences, useEducation, useCertifications, useProfile, useLeadership, useGallery } from "@/lib/api";
import { FolderGit2, Image as ImageIcon, Code2, Briefcase, GraduationCap, Award, Star, Eye, Users, Camera } from "lucide-react";
import { useStore } from "@/lib/store";

export function AdminOverview() {
  const { data: projects } = useProjects();
  const { data: media } = useMedia();
  const { data: skills } = useSkills();
  const { data: experiences } = useExperiences();
  const { data: education } = useEducation();
  const { data: certs } = useCertifications();
  const { data: leadership } = useLeadership();
  const { data: gallery } = useGallery();
  const { data: profile } = useProfile();
  const { setAdminTab } = useStore();

  const published = projects?.filter((p) => p.status === "published") ?? [];
  const drafts = projects?.filter((p) => p.status === "draft") ?? [];
  const featured = projects?.filter((p) => p.featured) ?? [];

  const stats = [
    { label: "Total projects", value: projects?.length ?? 0, icon: FolderGit2, tab: "projects" },
    { label: "Featured", value: featured.length, icon: Star, tab: "projects" },
    { label: "Published", value: published.length, icon: Eye, tab: "projects" },
    { label: "Drafts", value: drafts.length, icon: FolderGit2, tab: "projects" },
    { label: "Media assets", value: media?.length ?? 0, icon: ImageIcon, tab: "media" },
    { label: "Skill categories", value: skills?.length ?? 0, icon: Code2, tab: "skills" },
    { label: "Experiences", value: experiences?.length ?? 0, icon: Briefcase, tab: "experience" },
    { label: "Education", value: education?.length ?? 0, icon: GraduationCap, tab: "education" },
    { label: "Certifications", value: certs?.length ?? 0, icon: Award, tab: "certifications" },
    { label: "Leadership", value: leadership?.length ?? 0, icon: Users, tab: "leadership" },
    { label: "Gallery photos", value: gallery?.length ?? 0, icon: Camera, tab: "gallery" },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold">Welcome back</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {profile?.name} · {profile?.title}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
        {stats.map((s) => (
          <button
            key={s.label}
            onClick={() => setAdminTab(s.tab)}
            className="text-left"
          >
            <Card className="p-4 shadow-card hover:shadow-card-hover transition-shadow">
              <div className="flex items-center justify-between">
                <s.icon className="h-4 w-4 text-primary" />
                <span className="text-2xl font-display font-semibold tabular-nums">{s.value}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-2">{s.label}</div>
            </Card>
          </button>
        ))}
      </div>

      {/* Recent projects */}
      <Card className="p-5 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold">Recent projects</h3>
          <button onClick={() => setAdminTab("projects")} className="text-xs text-primary hover:underline">
            Manage all →
          </button>
        </div>
        <div className="space-y-2">
          {(projects ?? []).slice(0, 5).map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{p.title}</div>
                <div className="text-xs text-muted-foreground truncate">{p.category} · {p.technologies.length} techs</div>
              </div>
              <div className="flex items-center gap-1.5">
                {p.featured && <Star className="h-3 w-3 fill-[var(--brand-blue)] text-[var(--brand-blue)]" />}
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${p.status === "published" ? "bg-[var(--brand-green)]/10 text-[var(--brand-green)]" : "bg-muted text-muted-foreground"}`}>
                  {p.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tips */}
      <Card className="p-5 shadow-card bg-gradient-to-br from-accent/50 to-transparent">
        <h3 className="font-display font-semibold mb-2">Quick start</h3>
        <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
          <li>Upload screenshots and videos in <b>Media</b> first, then attach them to a project.</li>
          <li>Replace your resume PDF in <b>Resume</b> — the public site always points to the latest version.</li>
          <li>Tune the chatbot welcome message and suggested questions in <b>Settings</b>.</li>
          <li>All changes are saved to the database and visible immediately on the public site.</li>
        </ul>
      </Card>
    </div>
  );
}
