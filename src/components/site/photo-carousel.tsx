"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./lightbox";
import type { GalleryPhoto } from "@/lib/types";

/**
 * Compact horizontally-scrollable image carousel.
 *
 * - Multiple images side by side on desktop, single-snap on mobile
 * - Mouse drag to scroll (desktop)
 * - Native touch swipe (mobile, via scroll)
 * - Subtle navigation arrows that hide at scroll extremes
 * - Smooth scroll-snap transitions
 * - Click an image → opens Lightbox with prev/next/close
 *
 * Kept compact: fixed card height, does not dominate the section.
 */
export function PhotoCarousel({ photos }: { photos: GalleryPhoto[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // --- Drag-to-scroll (desktop mouse) ---
  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const onMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.isDown) return;
    const el = trackRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 4) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const endDrag = () => {
    dragState.current.isDown = false;
  };

  // --- Arrow navigation ---
  const scrollBy = useCallback((dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.querySelector("[data-card]")?.getBoundingClientRect().width ?? 240;
    el.scrollBy({ left: dir * (cardWidth + 12), behavior: "smooth" });
  }, []);

  // --- Track scroll position to show/hide arrows ---
  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      ro.disconnect();
    };
  }, [updateScrollState, photos.length]);

  const openLightbox = (i: number) => {
    // If the user was dragging, don't open the lightbox on that click
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    setLightboxIndex(i);
  };

  if (photos.length === 0) return null;

  return (
    <>
      <div className="relative group">
        {/* Left arrow */}
        {canPrev && (
          <button
            onClick={() => scrollBy(-1)}
            className="absolute left-1 top-1/2 -translate-y-1/2 z-10 grid h-8 w-8 place-items-center rounded-full bg-card/90 border border-border shadow-card text-foreground hover:bg-accent transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        {/* Track */}
        <div
          ref={trackRef}
          className="flex gap-3 overflow-x-auto scrollbar-thin snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none pb-1"
          style={{ scrollPaddingLeft: "0.5rem" }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseLeave={endDrag}
          onMouseUp={endDrag}
        >
          {photos.map((p, i) => (
            <button
              key={p.id}
              data-card
              onClick={() => openLightbox(i)}
              className="snap-start flex-shrink-0 group/card relative rounded-xl overflow-hidden border border-border bg-card hover:border-primary/40 transition-all focus:outline-none focus:ring-2 focus:ring-primary/40"
              style={{ width: "clamp(180px, 22vw, 260px)" }}
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={p.imageUrl}
                  alt={p.caption ?? "Gallery photo"}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover/card:scale-105"
                />
              </div>
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/0 to-background/0 opacity-0 group-hover/card:opacity-100 transition-opacity pointer-events-none">
                <div className="absolute bottom-0 inset-x-0 p-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <ImageIcon className="h-3 w-3" />
                    <span>Click to enlarge</span>
                  </div>
                </div>
              </div>
              {/* Caption */}
              {p.caption && (
                <div className="px-2.5 py-2 border-t border-border bg-card">
                  <p className="text-xs font-medium leading-tight line-clamp-1">{p.caption}</p>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Right arrow */}
        {canNext && (
          <button
            onClick={() => scrollBy(1)}
            className="absolute right-1 top-1/2 -translate-y-1/2 z-10 grid h-8 w-8 place-items-center rounded-full bg-card/90 border border-border shadow-card text-foreground hover:bg-accent transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
