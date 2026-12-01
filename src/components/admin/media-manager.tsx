"use client";

import { useCallback, useRef, useState } from "react";
import { useMedia, useUploadMedia, useDeleteMedia } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Upload, Trash2, Search, ImageIcon, VideoIcon, Loader2, CheckCircle2, X } from "lucide-react";
import type { MediaAsset } from "@/lib/types";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function MediaManager() {
  const { data: media, isLoading } = useMedia();
  const upload = useUploadMedia();
  const del = useDeleteMedia();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<MediaAsset | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = (media ?? []).filter((m) => {
    if (filter !== "all" && m.type !== filter) return false;
    if (search && !m.filename.toLowerCase().includes(search.toLowerCase()) && !m.altText?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      for (const file of Array.from(files)) {
        try {
          await upload.mutateAsync({ file });
          toast.success(`Uploaded ${file.name}`);
        } catch (err) {
          toast.error(`${file.name}: ${err instanceof Error ? err.message : "Upload failed"}`);
        }
      }
    },
    [upload]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const remove = async (m: MediaAsset) => {
    if (!confirm(`Delete "${m.filename}"? This will remove it from all projects using it.`)) return;
    try {
      await del.mutateAsync(m.id);
      toast.success("Media deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={onDrop}
        className={cn(
          "rounded-xl border-2 border-dashed p-8 text-center transition-colors",
          dragActive ? "border-primary bg-primary/5" : "border-border bg-card"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="mx-auto h-12 w-12 rounded-full bg-accent grid place-items-center mb-3">
          <Upload className="h-5 w-5 text-primary" />
        </div>
        <h3 className="font-display font-semibold">Drop files here</h3>
        <p className="text-sm text-muted-foreground mt-1">
          or click to browse · JPG, PNG, WebP up to 8MB · MP4, WebM up to 80MB
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 gap-1.5"
          onClick={() => inputRef.current?.click()}
          disabled={upload.isPending}
        >
          {upload.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {upload.isPending ? "Uploading…" : "Select files"}
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search filename or alt text…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
        <div className="flex gap-1">
          {(["all", "image", "video"] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              className="h-9 capitalize"
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-lg border border-border animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          {search || filter !== "all" ? "No media matches your filters." : "No media yet. Upload files above to get started."}
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((m) => (
            <Card key={m.id} className="overflow-hidden shadow-card group cursor-pointer" onClick={() => setPreview(m)}>
              <div className="relative aspect-square bg-accent">
                {m.type === "image" ? (
                  <img src={m.publicUrl} alt={m.altText ?? m.filename} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <video src={m.publicUrl} className="h-full w-full object-cover" preload="metadata" muted />
                )}
                <div className="absolute top-1.5 left-1.5">
                  {m.type === "image" ? (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-background/80 backdrop-blur text-[9px] font-mono">
                      <ImageIcon className="h-2.5 w-2.5" /> IMG
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-background/80 backdrop-blur text-[9px] font-mono">
                      <VideoIcon className="h-2.5 w-2.5" /> VID
                    </span>
                  )}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); remove(m); }}
                  className="absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded bg-background/80 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"
                  aria-label="Delete"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <div className="p-2">
                <div className="text-xs font-medium truncate">{m.filename}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                  <span>{formatSize(m.size)}</span>
                  {m.width && m.height && <span>· {m.width}×{m.height}</span>}
                </div>
                {/* Copy URL */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(m.publicUrl);
                    toast.success("URL copied");
                  }}
                  className="mt-1 text-[10px] text-primary hover:underline truncate block w-full text-left font-mono"
                  title="Click to copy URL"
                >
                  {m.publicUrl}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Tip: click a media item to copy its URL into a project field, or paste the URL directly into a project's <b>cover image</b> or <b>gallery</b> field below.
      </p>

      {/* Preview dialog */}
      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">{preview?.filename}</DialogTitle>
          </DialogHeader>
          {preview && (
            <div className="space-y-3">
              <div className="rounded-lg overflow-hidden border border-border bg-accent">
                {preview.type === "image" ? (
                  <img src={preview.publicUrl} alt={preview.altText ?? preview.filename} className="w-full" />
                ) : (
                  <video src={preview.publicUrl} controls className="w-full" />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Detail label="Type" value={preview.mimeType} />
                <Detail label="Size" value={formatSize(preview.size)} />
                <Detail label="Dimensions" value={preview.width && preview.height ? `${preview.width}×${preview.height}` : "—"} />
                <Detail label="Folder" value={preview.folder} />
                <Detail label="Uploaded" value={new Date(preview.createdAt).toLocaleString()} />
                <Detail label="Alt text" value={preview.altText ?? "—"} />
              </div>
              <div className="flex items-center gap-2">
                <Input readOnly value={preview.publicUrl} className="font-mono text-xs" />
                <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(preview.publicUrl); toast.success("URL copied"); }}>
                  Copy
                </Button>
                <Button size="sm" variant="outline" onClick={() => setPreview(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border p-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-mono text-xs truncate">{value}</div>
    </div>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
