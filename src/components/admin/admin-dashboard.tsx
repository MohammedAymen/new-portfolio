"use client";

import { AdminShell } from "./admin-shell";
import { AdminOverview } from "./admin-overview";
import { ProjectsManager } from "./projects-manager";
import { MediaManager } from "./media-manager";
import { ProfileManager } from "./profile-manager";
import { SkillsManager } from "./skills-manager";
import { ExperienceManager } from "./experience-manager";
import { EducationManager } from "./education-manager";
import { CertificationsManager } from "./certifications-manager";
import { LeadershipManager } from "./leadership-manager";
import { GalleryManager } from "./gallery-manager";
import { SettingsManager } from "./settings-manager";
import { ResumeManager } from "./resume-manager";
import { useStore } from "@/lib/store";

export function AdminDashboard() {
  const { adminTab } = useStore();

  return (
    <AdminShell>
      {adminTab === "overview" && <AdminOverview />}
      {adminTab === "projects" && <ProjectsManager />}
      {adminTab === "media" && <MediaManager />}
      {adminTab === "profile" && <ProfileManager />}
      {adminTab === "skills" && <SkillsManager />}
      {adminTab === "experience" && <ExperienceManager />}
      {adminTab === "education" && <EducationManager />}
      {adminTab === "certifications" && <CertificationsManager />}
      {adminTab === "leadership" && <LeadershipManager />}
      {adminTab === "gallery" && <GalleryManager />}
      {adminTab === "resume" && <ResumeManager />}
      {adminTab === "settings" && <SettingsManager />}
    </AdminShell>
  );
}
