"use client";

import { useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryPhoto } from "@/lib/types";

/**
 * Full-screen lightbox for gallery images.
 *
 * Features:
 * - Keyboard navigation: Esc to close, ←/→ to move
 * - Click backdrop to close
 * - Caption + description overlay
 * - Smooth fade-in / scale animation
 * - Touch swipe support on mobile (basic)
 */
export function Lightbox({
  photos,
  index,
  onClose,
  onNavigate,
}: {
  photos: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}) {
  const photo = photos[index];

  const goNext = useCallback(() => {
    onNavigate((index + 1) % photos.length);
  }, [index, photos.length, onNavigate]);

  const goPrev = useCallback(() => {
    onNavigate((index - 1 + photos.length) % photos.length);
  }, [index, photos.length, onNavigate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKey);
    // Lock body scroll while lightbox is open
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, goNext, goPrev]);

  // Basic touch swipe
  useEffect(() => {
    let startX = 0;
    const onStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
    };
    const onEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) {
        if (dx > 0) goPrev();
        else goNext();
      }
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [goNext, goPrev]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/95 backdrop-blur-sm" />

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-card border border-border text-foreground hover:bg-accent transition-colors"
        aria-label="Close"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Counter */}
      <div className="absolute top-4 left-4 z-10 text-xs font-mono text-muted-foreground bg-card/80 px-3 py-1.5 rounded-full border border-border">
        {index + 1} / {photos.length}
      </div>

      {/* Prev button (hidden if only 1 photo) */}
      {photos.length > 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          className="absolute left-2 sm:left-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-card border border-border text-foreground hover:bg-accent transition-colors"
          aria-label="Previous image"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {/* Image + caption */}
      <div
        className="relative z-[5] max-w-[90vw] max-h-[85vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={photo.imageUrl}
          alt={photo.caption ?? "Gallery photo"}
          className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl animate-scale-in"
        />
        {(photo.caption || photo.description) && (
          <div className="mt-3 max-w-xl text-center px-4">
            {photo.caption && (
              <p className="text-sm font-medium text-foreground">{photo.caption}</p>
            )}
            {photo.description && (
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{photo.description}</p>
            )}
          </div>
        )}
      </div>

      {/* Next button */}
      {photos.length > 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          className="absolute right-2 sm:right-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-card border border-border text-foreground hover:bg-accent transition-colors"
          aria-label="Next image"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      {/* Thumbnail strip (if more than 1 photo) */}
      {photos.length > 1 && photos.length <= 8 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-1.5 bg-card/80 p-1.5 rounded-full border border-border max-w-[90vw] overflow-x-auto scrollbar-thin">
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(i);
              }}
              className={cn(
                "h-10 w-10 rounded-full overflow-hidden flex-shrink-0 border-2 transition-all",
                i === index ? "border-primary scale-110" : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
