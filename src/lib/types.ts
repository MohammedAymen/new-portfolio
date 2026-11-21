/**
 * Shared portfolio types — used by both the public site and admin dashboard.
 */

export type Project = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  detailedDescription: string;
  problem: string | null;
  solution: string | null;
  features: string[];
  architecture: string | null;
  challenges: string | null;
  results: string | null;
  technologies: string[];
  category: string;
  status: "published" | "draft";
  featured: boolean;
  coverImage: string | null;
  galleryImages: string[];
  videoUrls: string[];
  demoUrl: string | null;
  githubUrl: string | null;
  docsUrl: string | null;
  createdAt: string;
  updatedAt: string;
  order: number;
};

export type MediaAsset = {
  id: string;
  filename: string;
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  description: string | null;
  type: "image" | "video" | "other";
  folder: string;
  createdAt: string;
};

export type SkillCategory = {
  id: string;
  name: string;
  icon: string | null;
  order: number;
  skills: string[];
};

export type Experience = {
  id: string;
  role: string;
  organization: string;
  period: string;
  current: boolean;
  description: string | null;
  bullets: string[];
  order: number;
};

export type Education = {
  id: string;
  institution: string;
  degree: string;
  period: string;
  grade: string | null;
  description: string | null;
  order: number;
};

export type Certification = {
  id: string;
  name: string;
  issuer: string | null;
  date: string | null;
  url: string | null;
  order: number;
};

export type Leadership = {
  id: string;
  role: string;
  organization: string;
  period: string;
  current: boolean;
  category: "leadership" | "achievement" | "competition" | "community";
  description: string | null;
  bullets: string[];
  order: number;
};

export type GalleryPhoto = {
  id: string;
  imageUrl: string;
  caption: string | null;
  description: string | null;
  category: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export const GALLERY_CATEGORIES = [
  { id: "trosc-leadership", label: "TROSC Leadership & Events" },
  { id: "bootcamps", label: "Technical Bootcamps & Workshops" },
  { id: "hackathons", label: "Hackathons & Competitions" },
  { id: "media", label: "Media & TV Appearance" },
  { id: "partnerships", label: "Community Partnerships" },
] as const;

export const LEADERSHIP_CATEGORIES = [
  { id: "leadership", label: "Leadership" },
  { id: "achievement", label: "Achievement" },
  { id: "competition", label: "Competition" },
  { id: "community", label: "Community" },
] as const;

export type Profile = {
  id: string;
  name: string;
  title: string;
  bio: string;
  heroHeadline: string;
  heroSubline: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string | null;
  profileImage: string | null;
  location: string | null;
  availability: string | null;
  resumeUrl: string | null;
  resumeLabel: string | null;
};

export type SiteSettings = {
  id: string;
  chatbotEnabled: boolean;
  chatbotEndpoint: string;
  chatbotWelcomeTitle: string;
  chatbotWelcomeBody: string;
  suggestedQuestions: string[];
  defaultTheme: "light" | "dark" | "system";
  seoTitle: string | null;
  seoDescription: string | null;
  socialImage: string | null;
  footerText: string;
  githubUsername: string;
};

export type GithubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  topics: string[];
  homepage: string | null;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  ts: number;
  error?: boolean;
};
