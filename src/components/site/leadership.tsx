"use client";

import { Section, SectionHeading } from "./section";
import { PhotoCarousel } from "./photo-carousel";
import { useLeadership, useGallery } from "@/lib/api";
import { GALLERY_CATEGORIES, LEADERSHIP_CATEGORIES } from "@/lib/types";
import type { GalleryPhoto, Leadership } from "@/lib/types";
import { Users, Trophy, Medal, Heart, ChevronRight, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORY_ICON: Record<string, typeof Users> = {
  leadership: Users,
  achievement: Medal,
  competition: Trophy,
  community: Heart,
};

export function LeadershipSection() {
  const { data: leadership, isLoading } = useLeadership();
  const { data: galleryPhotos } = useGallery();

  const items = leadership ?? [];
  const photos = galleryPhotos ?? [];

  // Group photos by category for the gallery tabs
  const photosByCategory = GALLERY_CATEGORIES.map((cat) => ({
    ...cat,
    photos: photos.filter((p) => p.category === cat.id).sort((a, b) => a.order - b.order),
  }));

  // Group leadership entries by category label
  const grouped = LEADERSHIP_CATEGORIES.map((cat) => ({
    ...cat,
    items: items.filter((l) => l.category === cat.id),
  })).filter((g) => g.items.length > 0);

  const hasAnyPhotos = photos.length > 0;

  return (
    <Section id="leadership" className="bg-surface/40">
      <SectionHeading
        eyebrow="Leadership & Community"
        title="Beyond the code."
        description="Volunteer leadership, competitive programming, and community work — kept separate from professional experience so the engineering work stays the focus."
      />

      {/* Leadership entries grouped by category */}
      <div className="mt-10 space-y-8">
        {isLoading
          ? Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-32 rounded-xl border border-border bg-card animate-pulse" />
            ))
          : grouped.map((group) => (
              <div key={group.id}>
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2 mb-3">
                  {(() => {
                    const Icon = CATEGORY_ICON[group.id] ?? Users;
                    return <Icon className="h-4 w-4" />;
                  })()}
                  {group.label}
                </h3>
                <div className="space-y-3">
                  {group.items.map((item: Leadership) => (
                    <LeadershipCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            ))}
      </div>

      {/* Photo gallery — compact, doesn't dominate */}
      <div className="mt-12">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2 mb-4">
          <Camera className="h-4 w-4" /> Photo Gallery
        </h3>

        {hasAnyPhotos ? (
          <div className="space-y-5">
            {photosByCategory.map(
              (cat) =>
                cat.photos.length > 0 && (
                  <div key={cat.id}>
                    <div className="text-xs font-medium text-muted-foreground mb-2">{cat.label}</div>
                    <PhotoCarousel photos={cat.photos as GalleryPhoto[]} />
                  </div>
                )
            )}
          </div>
        ) : (
          <EmptyGalleryState />
        )}
      </div>
    </Section>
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
    </div>
  );
}

function EmptyGalleryState() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent mb-3">
        <Camera className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="text-sm font-medium text-foreground">No photos uploaded yet</p>
      <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
        Photos documenting leadership events, bootcamps, competitions, and community work will appear here once uploaded from the admin dashboard.
      </p>
    </div>
  );
}
