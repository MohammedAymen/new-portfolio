"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  Project,
  MediaAsset,
  Profile,
  SiteSettings,
  SkillCategory,
  Experience,
  Education,
  Certification,
  GithubRepo,
  Leadership,
  GalleryPhoto,
} from "@/lib/types";

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const message = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status}: ${message}`);
  }
  return res.json() as Promise<T>;
}

/* ---------- Public portfolio data ---------- */

export function useProfile() {
  return useQuery<Profile>({
    queryKey: ["profile"],
    queryFn: () => jsonFetch<Profile>("/api/profile"),
  });
}

export function useProjects() {
  return useQuery<Project[]>({
    queryKey: ["projects"],
    queryFn: () => jsonFetch<Project[]>("/api/projects"),
  });
}

export function useSettings() {
  return useQuery<SiteSettings>({
    queryKey: ["settings"],
    queryFn: () => jsonFetch<SiteSettings>("/api/settings"),
  });
}

export function useSkills() {
  return useQuery<SkillCategory[]>({
    queryKey: ["skills"],
    queryFn: () => jsonFetch<SkillCategory[]>("/api/skills"),
  });
}

export function useExperiences() {
  return useQuery<Experience[]>({
    queryKey: ["experiences"],
    queryFn: () => jsonFetch<Experience[]>("/api/experience"),
  });
}

export function useEducation() {
  return useQuery<Education[]>({
    queryKey: ["education"],
    queryFn: () => jsonFetch<Education[]>("/api/education"),
  });
}

export function useCertifications() {
  return useQuery<Certification[]>({
    queryKey: ["certifications"],
    queryFn: () => jsonFetch<Certification[]>("/api/certifications"),
  });
}

export function useLeadership() {
  return useQuery<Leadership[]>({
    queryKey: ["leadership"],
    queryFn: () => jsonFetch<Leadership[]>("/api/leadership"),
  });
}

export function useGallery() {
  return useQuery<GalleryPhoto[]>({
    queryKey: ["gallery"],
    queryFn: () => jsonFetch<GalleryPhoto[]>("/api/gallery"),
    staleTime: 60 * 1000,
  });
}

export function useGithub() {
  return useQuery<{ repos: GithubRepo[]; cached: boolean; stale?: boolean; fallback?: boolean; username: string; note?: string }>({
    queryKey: ["github"],
    queryFn: () => jsonFetch("/api/github"),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSession() {
  return useQuery<{ authenticated: boolean; email?: string; name?: string }>({
    queryKey: ["session"],
    queryFn: () => jsonFetch("/api/session"),
    staleTime: 60 * 1000,
  });
}

/* ---------- Mutations (admin) ---------- */

export function useSaveProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: Partial<Project> & { id?: string }) => {
      if (p.id) return jsonFetch<Project>(`/api/projects/${p.id}`, { method: "PUT", body: JSON.stringify(p) });
      return jsonFetch<Project>("/api/projects", { method: "POST", body: JSON.stringify(p) });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/projects/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: Partial<Profile>) => jsonFetch<Profile>("/api/profile", { method: "PUT", body: JSON.stringify(p) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (s: Partial<SiteSettings>) => jsonFetch<SiteSettings>("/api/settings", { method: "PUT", body: JSON.stringify(s) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });
}

export function useMedia() {
  return useQuery<MediaAsset[]>({
    queryKey: ["media"],
    queryFn: () => jsonFetch<MediaAsset[]>("/api/media"),
  });
}

export function useUploadMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { file: File; altText?: string; description?: string; folder?: string }) => {
      const form = new FormData();
      form.append("file", vars.file);
      if (vars.altText) form.append("altText", vars.altText);
      if (vars.description) form.append("description", vars.description);
      if (vars.folder) form.append("folder", vars.folder);
      const res = await fetch("/api/media", { method: "POST", body: form });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `Upload failed (${res.status})`);
      }
      return res.json() as Promise<MediaAsset>;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["media"] }),
  });
}

export function useDeleteMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/media/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["media"] }),
  });
}

export function usePatchMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { id: string; altText?: string; description?: string; folder?: string }) =>
      jsonFetch<MediaAsset>(`/api/media/${vars.id}`, { method: "PATCH", body: JSON.stringify(vars) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["media"] }),
  });
}

export function useSaveSkillCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (c: Partial<SkillCategory> & { id?: string }) => {
      if (c.id) return jsonFetch<SkillCategory>(`/api/skills/${c.id}`, { method: "PUT", body: JSON.stringify(c) });
      return jsonFetch<SkillCategory>("/api/skills", { method: "POST", body: JSON.stringify(c) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["skills"] }),
  });
}

export function useDeleteSkillCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/skills/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["skills"] }),
  });
}

export function useSaveExperience() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (e: Partial<Experience> & { id?: string }) => {
      if (e.id) return jsonFetch<Experience>(`/api/experience/${e.id}`, { method: "PUT", body: JSON.stringify(e) });
      return jsonFetch<Experience>("/api/experience", { method: "POST", body: JSON.stringify(e) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["experiences"] }),
  });
}

export function useDeleteExperience() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/experience/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["experiences"] }),
  });
}

export function useSaveEducation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (e: Partial<Education> & { id?: string }) => {
      if (e.id) return jsonFetch<Education>(`/api/education/${e.id}`, { method: "PUT", body: JSON.stringify(e) });
      return jsonFetch<Education>("/api/education", { method: "POST", body: JSON.stringify(e) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["education"] }),
  });
}

export function useDeleteEducation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/education/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["education"] }),
  });
}

export function useSaveCertification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (c: Partial<Certification> & { id?: string }) => {
      if (c.id) return jsonFetch<Certification>(`/api/certifications/${c.id}`, { method: "PUT", body: JSON.stringify(c) });
      return jsonFetch<Certification>("/api/certifications", { method: "POST", body: JSON.stringify(c) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["certifications"] }),
  });
}

export function useDeleteCertification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/certifications/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["certifications"] }),
  });
}

export function useUploadResume() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { file: File; label?: string }) => {
      const form = new FormData();
      form.append("file", vars.file);
      if (vars.label) form.append("label", vars.label);
      const res = await fetch("/api/resume", { method: "POST", body: form });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `Upload failed (${res.status})`);
      }
      return res.json() as Promise<{ resumeUrl: string; resumeLabel: string }>;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

/* ---------- Leadership mutations ---------- */

export function useSaveLeadership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (l: Partial<Leadership> & { id?: string }) => {
      if (l.id) return jsonFetch<Leadership>(`/api/leadership/${l.id}`, { method: "PUT", body: JSON.stringify(l) });
      return jsonFetch<Leadership>("/api/leadership", { method: "POST", body: JSON.stringify(l) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leadership"] }),
  });
}

export function useDeleteLeadership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/leadership/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leadership"] }),
  });
}

/* ---------- Gallery mutations ---------- */

export function useUploadGalleryPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { file: File; caption?: string; description?: string; category: string }) => {
      const form = new FormData();
      form.append("file", vars.file);
      form.append("category", vars.category);
      if (vars.caption) form.append("caption", vars.caption);
      if (vars.description) form.append("description", vars.description);
      const res = await fetch("/api/gallery", { method: "POST", body: form });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `Upload failed (${res.status})`);
      }
      return res.json() as Promise<GalleryPhoto>;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["gallery"] }),
  });
}

export function usePatchGalleryPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { id: string; caption?: string; description?: string; category?: string; order?: number }) =>
      jsonFetch<GalleryPhoto>(`/api/gallery/${vars.id}`, { method: "PATCH", body: JSON.stringify(vars) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["gallery"] }),
  });
}

export function useDeleteGalleryPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => jsonFetch(`/api/gallery/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["gallery"] }),
  });
}
