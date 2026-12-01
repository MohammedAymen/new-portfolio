"use client";

import { Section, SectionHeading } from "./section";
import { PhotoCarousel } from "./photo-carousel";
import { useLeadership, useGallery } from "@/lib/api";
import type { GalleryPhoto, Leadership } from "@/lib/types";
import {
  Users,
  Trophy,
  Medal,
  Tv,
  ChevronRight,
  Play,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORY_ICON: Record<string, typeof Users> = {
  leadership: Users,
  achievement: Medal,
  competition: Trophy,
  media: Tv,
};

export function LeadershipSection() {
  const { data: leadership, isLoading } = useLeadership();
  const { data: galleryPhotos } = useGallery();

  const items = leadership ?? [];
  const photos = galleryPhotos ?? [];

  // Group entries into the three visual groups
  const troscEntry = items.find((l) => l.category === "leadership");
  const achievementEntries = items.filter((l) => l.category === "achievement" || l.category === "competition");
  const mediaEntries = items.filter((l) => l.category === "media");

  return (
    <Section id="leadership" className="bg-surface/40">
      <SectionHeading
        eyebrow="Leadership & Community"
        title="Beyond the code."
        description="Volunteer leadership, competitive programming, and community work — kept separate from professional experience so the engineering work stays the focus."
      />

      <div className="mt-10 space-y-10">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl border border-border bg-card animate-pulse" />
          ))
        ) : (
          <>
            {/* Group A: TROSC Leadership */}
            {troscEntry && (
              <LeadershipGroup
                title="Leadership & Community"
                icon={Users}
              >
                <LeadershipCard item={troscEntry} />
                <EntryCarousel
                  photos={photos.filter((p) => p.category === troscEntry.galleryCategory)}
                />
              </LeadershipGroup>
            )}

            {/* Group B: Achievements & Competitions */}
            {achievementEntries.length > 0 && (
              <LeadershipGroup
                title="Achievements & Competitions"
                icon={Trophy}
              >
                <div className="space-y-4">
                  {achievementEntries.map((item) => (
                    <div key={item.id}>
                      <LeadershipCard item={item} />
                      <EntryCarousel
                        photos={photos.filter((p) => p.category === item.galleryCategory)}
                      />
                    </div>
                  ))}
                </div>
              </LeadershipGroup>
            )}

            {/* Group C: Media Appearance */}
            {mediaEntries.length > 0 && (
              <LeadershipGroup
                title="Media Appearance"
                icon={Tv}
              >
                <div className="space-y-4">
                  {mediaEntries.map((item) => (
                    <div key={item.id}>
                      <LeadershipCard item={item} />
                      <EntryCarousel
                        photos={photos.filter((p) => p.category === item.galleryCategory)}
                      />
                    </div>
                  ))}
                </div>
              </LeadershipGroup>
            )}
          </>
        )}
      </div>
    </Section>
  );
}

function LeadershipGroup({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Users;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4" />
        {title}
      </h3>
      {children}
    </div>
  );
}

function LeadershipCard({ item }: { item: Leadership }) {
  const Icon = CATEGORY_ICON[item.category] ?? Users;
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-shadow">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display font-semibold text-base flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          {item.role}
        </h4>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs font-mono",
            item.current ? "text-[var(--brand-green)]" : "text-muted-foreground"
          )}
        >
          {item.current && <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-green)] animate-pulse-dot" />}
          {item.period}
        </span>
      </div>
      <div className="text-sm text-primary mt-0.5 font-medium">{item.organization}</div>
      {item.description && (
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.description}</p>
      )}
      {item.bullets.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {item.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
              <ChevronRight className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
      {/* Video link for media entries */}
      {item.videoUrl && (
        <a
          href={item.videoUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <Play className="h-3.5 w-3.5" />
          Watch video
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
      )}
    </div>
  );
}

/**
 * Per-entry contextual carousel.
 * Renders nothing on the public site when no photos are uploaded for
 * this specific entry — the carousel is hidden entirely rather than
 * showing an empty state. The admin dashboard handles uploads separately.
 */
function EntryCarousel({ photos }: { photos: GalleryPhoto[] }) {
  if (photos.length === 0) return null;
  const sorted = [...photos].sort((a, b) => a.order - b.order);
  return (
    <div className="mt-3">
      <PhotoCarousel photos={sorted} />
    </div>
  );
}
