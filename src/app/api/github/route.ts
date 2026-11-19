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
      if (cache) return NextResponse.json({ repos: cache.data, cached: true, stale: true, username });
      return NextResponse.json(
        { error: `GitHub API responded ${res.status}`, repos: [], username },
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
    if (cache) return NextResponse.json({ repos: cache.data, cached: true, stale: true, username });
    return NextResponse.json(
      { error: "Failed to reach GitHub API", repos: [], username },
      { status: 200 }
    );
  }
}
