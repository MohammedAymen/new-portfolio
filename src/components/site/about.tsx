"use client";

import { Section, SectionHeading } from "./section";
import { useProfile } from "@/lib/api";
import { Cpu, Server, Sparkles, GitBranch, Boxes, Trophy } from "lucide-react";

const HIGHLIGHTS = [
  { icon: Cpu, label: "CS background", sub: "Suez Canal University" },
  { icon: Server, label: "Backend engineering", sub: "FastAPI · REST APIs" },
  { icon: Sparkles, label: "AI & RAG", sub: "LangChain · FAISS · ChromaDB" },
  { icon: GitBranch, label: "Production deployments", sub: "Docker · AWS · Railway" },
  { icon: Boxes, label: "Problem-solving", sub: "4 years ECPC, C++" },
  { icon: Trophy, label: "Team leadership", sub: "200+ volunteer students" },
];

export function About() {
  const { data: profile } = useProfile();
  return (
    <Section id="about">
      <SectionHeading
        eyebrow="About"
        title="Software engineer who ships reliable systems."
        description="Computer Science graduate with four years of competitive programming. I build backend systems and integrate AI where it earns its place — not as a buzzword."
      />

      <div className="mt-10 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-4 text-base leading-relaxed text-muted-foreground">
          <p>
            {profile?.bio ||
              "Software engineer with a Computer Science background and four years of competitive programming in C++. I build reliable backend systems and ship AI features that earn their place in production — RAG pipelines, LLM-based extraction and classification, multi-provider fallback, and automated evaluation."}
          </p>
          <p>
            I have taken a client's AI platform from the first requirements call to a deployed service on Railway, defining the API contract that three other developers (backend, UI/UX, Flutter) built against in parallel. I also led a 200+ volunteer student team, teaching Python and AI to cohorts of 50+.
          </p>
          <p>
            My approach is engineering-first: define the contract, build the pipeline, measure with real evaluation (RAG Triad, golden test sets, repeated-run stability), and ship something maintainable. AI is integrated when it adds real value — not sprinkled on top.
          </p>
        </div>

        <div className="lg:col-span-5 grid sm:grid-cols-2 gap-3 self-start">
          {HIGHLIGHTS.map((h) => (
            <div
              key={h.label}
              className="rounded-xl border border-border bg-card p-4 shadow-card hover:shadow-card-hover transition-shadow"
            >
              <h.icon className="h-5 w-5 text-primary mb-2" />
              <div className="text-sm font-medium">{h.label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{h.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
