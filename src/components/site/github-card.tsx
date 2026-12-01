"use client";

import { useState, useMemo } from "react";
import { useGithub } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, GitFork, RefreshCw, Github, AlertTriangle, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "Python", "C++", "AI / ML", "Backend", "Other"] as const;
type Filter = (typeof FILTERS)[number];

function classifyRepo(r: { language: string | null; topics: string[]; name: string }): Filter {
  const lang = (r.language ?? "").toLowerCase();
  const topics = (r.topics ?? []).map((t) => t.toLowerCase());
  const name = r.name.toLowerCase();
  if (lang === "python") {
    if (topics.some((t) => ["ai", "ml", "rag", "llm", "langchain", "machine-learning", "deep-learning"].includes(t)) ||
        /rag|llm|ai|ml|skin|lesion|match|agent|tutor|learning/.test(name)) {
      return "AI / ML";
    }
    if (topics.some((t) => ["fastapi", "api", "backend", "flask", "rest"].includes(t)) ||
        /api|service|backend|fastapi|match/.test(name)) {
      return "Backend";
    }
    return "Python";
  }
  if (lang === "c++" || lang === "c") return "C++";
  return "Other";
}

export function GithubCard() {
  const { data, isLoading, isError, refetch, isFetching } = useGithub();
  const [filter, setFilter] = useState<Filter>("All");

  const repos = data?.repos ?? [];
  const filtered = useMemo(() => {
    if (filter === "All") return repos;
    return repos.filter((r) => classifyRepo(r) === filter);
  }, [repos, filter]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { All: repos.length, Python: 0, "C++": 0, "AI / ML": 0, Backend: 0, Other: 0 };
    for (const r of repos) c[classifyRepo(r)]++;
    return c;
  }, [repos]);

  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);

  return (
    <Card className="p-5 sm:p-6 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent">
            <Github className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display font-semibold text-base leading-tight">GitHub</h3>
            <p className="text-xs text-muted-foreground">
              @{data?.username ?? "MohammedAymen"} · {repos.length} public repos · {totalStars} stars
              {data?.fallback && <span className="text-amber-500"> · curated</span>}
              {data?.stale && !data?.fallback && <span className="text-amber-500"> · cached</span>}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full"
          onClick={() => refetch()}
          disabled={isFetching}
          aria-label="Refresh"
          title="Refresh"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} />
        </Button>
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all",
              filter === f
                ? "bg-foreground text-background border-foreground"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            )}
          >
            {f}
            {counts[f] > 0 && (
              <span className={cn("text-[10px] tabular-nums", filter === f ? "text-background/70" : "text-muted-foreground/70")}>
                {counts[f]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="mt-4 max-h-96 overflow-y-auto scrollbar-thin -mx-1 px-1">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-400">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4" /> Could not reach GitHub API
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Showing cached data if available. Try refresh in a moment.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-sm text-muted-foreground py-8 text-center">
            No repositories in this filter.
          </div>
        ) : (
          <ul className="space-y-1.5">
            {filtered.slice(0, 12).map((r) => (
              <li key={r.id}>
                <a
                  href={r.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group block rounded-lg border border-border bg-card hover:bg-accent hover:border-primary/30 transition-colors p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-mono text-sm font-medium truncate group-hover:text-primary transition-colors">
                      {r.name}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
                      {r.stargazers_count > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <Star className="h-3 w-3" /> {r.stargazers_count}
                        </span>
                      )}
                      {r.forks_count > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <GitFork className="h-3 w-3" /> {r.forks_count}
                        </span>
                      )}
                    </div>
                  </div>
                  {r.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{r.description}</p>
                  )}
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                    {r.language && (
                      <span className="inline-flex items-center gap-1">
                        <span className={cn("h-1.5 w-1.5 rounded-full", langColor(r.language))} />
                        {r.language}
                      </span>
                    )}
                    <span>Updated {new Date(r.updated_at).toLocaleDateString()}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <Button asChild variant="outline" size="sm" className="w-full gap-1.5">
          <a href={`https://github.com/${data?.username ?? "MohammedAymen"}`} target="_blank" rel="noreferrer">
            View full profile <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
        </Button>
      </div>
    </Card>
  );
}

function langColor(lang: string): string {
  const map: Record<string, string> = {
    Python: "bg-[#3572A5]",
    "C++": "bg-[#f34b7d]",
    C: "bg-[#555]",
    TypeScript: "bg-[#3178c6]",
    JavaScript: "bg-[#f1e05a]",
    HTML: "bg-[#e34c26]",
    Shell: "bg-[#89e051]",
    Dockerfile: "bg-[#384d54]",
    "Jupyter Notebook": "bg-[#DA5B0B]",
  };
  return map[lang] ?? "bg-muted-foreground";
}
