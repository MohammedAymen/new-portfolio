import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// In-memory cache (per process) to avoid hitting GitHub API on every request.
// TTL: 10 minutes. Falls back to cached data if the upstream call fails.
type Cache = { at: number; data: Repo[] };
let cache: Cache | null = null;
const TTL_MS = 10 * 60 * 1000;

type Repo = {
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

// Curated fallback repos, used only when the live GitHub API is unreachable
// (rate limit, network error). Values reflect the public repositories listed
// on https://github.com/MohammedAymen and are kept conservative (real stars
// counts can only go up over time, so when the API recovers the cached entry
// is refreshed automatically on the next TTL expiry).
const FALLBACK_REPOS: Repo[] = [
  {
    id: 1,
    name: "personal-ai-agent",
    description:
      "A production-ready RAG pipeline that acts as a personal AI assistant — answers questions about my skills, projects & experience using real data from my CV, GitHub & LinkedIn. Built with LangChain, Gemini, FastAPI & FAISS. Live on my portfolio.",
    html_url: "https://github.com/MohammedAymen/personal-ai-agent",
    language: "Python",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-05-03T00:00:00Z",
    topics: ["ai", "docker", "faiss", "fastapi", "gemini-api", "huggingface-spaces", "langchain", "llm", "personal-assistant", "portfolio-website", "python", "rag", "retrieval-augmented-generation"],
    homepage: "https://mohamed10ayman24-personal-ai-agent.hf.space",
  },
  {
    id: 2,
    name: "CVMATCH",
    description:
      "AI-powered job-matching system: parses CV + GitHub into ChromaDB, scrapes live listings (Playwright), filters by embedding similarity, scores fit with an LLM returning structured JSON. Multi-provider fallback (Groq/Gemini/Ollama) + RAG Triad evaluation.",
    html_url: "https://github.com/MohammedAymen/CVMATCH",
    language: "Python",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-04-15T00:00:00Z",
    topics: ["python", "fastapi", "chromadb", "rag", "llm", "playwright", "ai", "job-matcher"],
    homepage: null,
  },
  {
    id: 3,
    name: "ai_service",
    description:
      "Adaptive learning platform — FastAPI service with personalized learning paths, AI-generated MCQs, live coding assessment (Piston), context-aware AI tutor with tool routing, and multi-model fallback. Deployed on Railway.",
    html_url: "https://github.com/MohammedAymen/ai_service",
    language: "Python",
    stargazers_count: 1,
    forks_count: 1,
    updated_at: "2025-11-10T00:00:00Z",
    topics: ["python", "fastapi", "gemini", "ai", "education", "railway"],
    homepage: null,
  },
  {
    id: 4,
    name: "Matching-IDs",
    description:
      "Graduation project — blockchain-based secure voting with face recognition (DeepFace), anti-spoofing, and OCR ID verification (custom-trained Tesseract for Arabic ID numbers). Services deployed to AWS EC2 behind a unified API.",
    html_url: "https://github.com/MohammedAymen/Matching-IDs",
    language: "Python",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2024-06-01T00:00:00Z",
    topics: ["python", "opencv", "tesseract", "deepface", "aws", "blockchain", "computer-vision"],
    homepage: null,
  },
  {
    id: 5,
    name: "skin-lesion-classification",
    description:
      "Deep learning classifier for 7 skin disease categories. Fine-tuned MobileNetV3Small on 7,000 images with class weights and AdamW: 81.6% test accuracy, macro F1 0.82, val AUC 0.985. Exported a ~4 MB FP16 TFLite model.",
    html_url: "https://github.com/MohammedAymen/skin-lesion-classification",
    language: "Python",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2024-03-20T00:00:00Z",
    topics: ["python", "tensorflow", "keras", "mobilenetv3", "deep-learning", "computer-vision", "medical"],
    homepage: null,
  },
  {
    id: 6,
    name: "Warrior-Game",
    description: "AI game featuring A* pathfinding, grid-based obstacle detection, real-time combat, and a scoring system.",
    html_url: "https://github.com/MohammedAymen/Warrior-Game",
    language: "Python",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2023-12-05T00:00:00Z",
    topics: ["python", "algorithms", "astar", "game-ai"],
    homepage: null,
  },
  {
    id: 7,
    name: "Trosc-Ramadan-Challenge23",
    description: "Competitive programming solutions for the TROSC Ramadan Challenge 2023.",
    html_url: "https://github.com/MohammedAymen/Trosc-Ramadan-Challenge23",
    language: "C++",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2023-04-10T00:00:00Z",
    topics: ["cpp", "competitive-programming"],
    homepage: null,
  },
  {
    id: 8,
    name: "Image-processing-project",
    description: "Image processing experiments and assignments — Jupyter notebooks covering filtering, transforms, and feature extraction.",
    html_url: "https://github.com/MohammedAymen/Image-processing-project",
    language: "Jupyter Notebook",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2023-05-15T00:00:00Z",
    topics: ["python", "image-processing", "opencv"],
    homepage: null,
  },
  {
    id: 9,
    name: "MohammedAymen",
    description: "GitHub profile README — config files for my GitHub profile.",
    html_url: "https://github.com/MohammedAymen/MohammedAymen",
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-05-01T00:00:00Z",
    topics: [],
    homepage: "https://portfolio-wine-nine-73.vercel.app/",
  },
];

export async function GET() {
  const settings = await db.siteSetting.findUnique({ where: { id: "site" } });
  const username = settings?.githubUsername || "MohammedAymen";

  if (cache && Date.now() - cache.at < TTL_MS) {
    return NextResponse.json({ repos: cache.data, cached: true, username });
  }

  try {
    const res = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        // Unauthenticated requests are limited to 60/hour per IP — fine for a portfolio.
        // A token can be added later via GITHUB_TOKEN env var if needed.
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      next: { revalidate: 600 },
    });

    if (!res.ok) {
      // Fall back to stale cache if upstream errors out (rate limit, network).
      // If no cache yet, use the curated FALLBACK_REPOS so the portfolio never
      // shows an empty GitHub section. We mark `stale: true` and `fallback: true`
      // so the UI can hint to the visitor that the data is offline-curated.
      if (cache) {
        return NextResponse.json({ repos: cache.data, cached: true, stale: true, username });
      }
      return NextResponse.json(
        { repos: FALLBACK_REPOS, cached: false, stale: true, fallback: true, username, note: "GitHub API rate-limited — showing curated repos." },
        { status: 200 }
      );
    }

    const data = (await res.json()) as Repo[];
    const cleaned = data
      .filter((r) => !r.name.startsWith("."))
      .map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        html_url: r.html_url,
        language: r.language,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        updated_at: r.updated_at,
        topics: (r as { topics?: string[] }).topics ?? [],
        homepage: r.homepage,
      }))
      .sort((a, b) => b.stargazers_count - a.stargazers_count);

    cache = { at: Date.now(), data: cleaned };
    return NextResponse.json({ repos: cleaned, cached: false, username });
  } catch {
    if (cache) {
      return NextResponse.json({ repos: cache.data, cached: true, stale: true, username });
    }
    return NextResponse.json(
      { repos: FALLBACK_REPOS, cached: false, stale: true, fallback: true, username, note: "GitHub API unreachable — showing curated repos." },
      { status: 200 }
    );
  }
}
