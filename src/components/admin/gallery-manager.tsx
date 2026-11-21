"use client";

import { useState, useRef } from "react";
import { useGallery, useUploadGalleryPhoto, usePatchGalleryPhoto, useDeleteGalleryPhoto } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Upload,
  Trash2,
  Pencil,
  Save,
  X,
  Loader2,
  Camera,
  ChevronUp,
  ChevronDown,
  ImageIcon,
} from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/types";
import type { GalleryPhoto } from "@/lib/types";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function GalleryManager() {
  const { data: photos } = useGallery();
  const upload = useUploadGalleryPhoto();
  const patch = usePatchGalleryPhoto();
  const del = useDeleteGalleryPhoto();
  const [uploadCategory, setUploadCategory] = useState<string>("trosc-leadership");
  const [dragOver, setDragOver] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState<string>("trosc-leadership");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | File[]) => {
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (arr.length === 0) {
      toast.error("Please select image files (JPG, PNG, WebP)");
      return;
    }
    let ok = 0;
    let fail = 0;
    for (const f of arr) {
      try {
        await upload.mutateAsync({ file: f, category: uploadCategory });
        ok++;
      } catch (err) {
        fail++;
        toast.error(`${f.name}: ${err instanceof Error ? err.message : "upload failed"}`);
      }
    }
    if (ok > 0) toast.success(`Uploaded ${ok} photo${ok > 1 ? "s" : ""}${fail > 0 ? `, ${fail} failed` : ""}`);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) handleFiles(e.dataTransfer.files);
  };

  const startEdit = (p: GalleryPhoto) => {
    setEditingId(p.id);
    setEditCaption(p.caption ?? "");
    setEditDescription(p.description ?? "");
    setEditCategory(p.category);
  };

  const saveEdit = async (id: string) => {
    try {
      await patch.mutateAsync({ id, caption: editCaption, description: editDescription, category: editCategory });
      toast.success("Updated");
      setEditingId(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const move = async (p: GalleryPhoto, dir: -1 | 1) => {
    const catPhotos = (photos ?? []).filter((x) => x.category === p.category).sort((a, b) => a.order - b.order);
    const idx = catPhotos.findIndex((x) => x.id === p.id);
    const swapWith = catPhotos[idx + dir];
    if (!swapWith) return;
    // Swap orders
    await Promise.all([
      patch.mutateAsync({ id: p.id, order: swapWith.order }),
      patch.mutateAsync({ id: swapWith.id, order: p.order }),
    ]);
  };

  const categoryLabel = (id: string) => GALLERY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  // Group photos by category
  const grouped = GALLERY_CATEGORIES.map((cat) => ({
    ...cat,
    photos: (photos ?? []).filter((p) => p.category === cat.id).sort((a, b) => a.order - b.order),
  }));

  return (
    <div className="space-y-6">
      {/* Upload area */}
      <Card className="p-5 shadow-card">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h3 className="font-display font-semibold text-sm flex items-center gap-2">
            <Upload className="h-4 w-4" /> Upload photos
          </h3>
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Category:</Label>
            <Select value={uploadCategory} onValueChange={setUploadCategory}>
              <SelectTrigger className="h-8 w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GALLERY_CATEGORIES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div
          className={cn(
            "rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer",
            dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
          )}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => { if (e.target.files) handleFiles(e.target.files); e.target.value = ""; }}
          />
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-accent mb-2">
            <ImageIcon className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium">Drop images here or click to browse</p>
          <p className="text-xs text-muted-foreground mt-1">
            JPG, PNG, WebP up to 8MB · Uploads to <strong>{categoryLabel(uploadCategory)}</strong>
          </p>
          {upload.isPending && (
            <div className="mt-3 inline-flex items-center gap-2 text-xs text-primary">
              <Loader2 className="h-3 w-3 animate-spin" /> Uploading…
            </div>
          )}
        </div>
      </Card>

      {/* Photo grid by category */}
      {grouped.map((group) =>
        group.photos.length > 0 ? (
          <div key={group.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                <Camera className="h-4 w-4" /> {group.label}
                <span className="text-xs text-muted-foreground font-normal">({group.photos.length})</span>
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {group.photos.map((p, i) => (
                <Card key={p.id} className="overflow-hidden shadow-card">
                  <div className="aspect-[4/3] bg-muted relative group">
                    <img src={p.imageUrl} alt={p.caption ?? ""} className="h-full w-full object-cover" />
                    {/* Action overlay */}
                    <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => startEdit(p)}
                        title="Edit"
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:text-destructive"
                        onClick={() => { if (confirm(`Delete "${p.caption ?? "this photo"}"?`)) del.mutateAsync(p.id); }}
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    {/* Reorder buttons */}
                    <div className="absolute top-1 right-1 flex flex-col gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 bg-card/80 border border-border"
                        disabled={i === 0 || patch.isPending}
                        onClick={() => move(p, -1)}
                        title="Move up"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 bg-card/80 border border-border"
                        disabled={i === group.photos.length - 1 || patch.isPending}
                        onClick={() => move(p, 1)}
                        title="Move down"
                      >
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  {/* Caption */}
                  <div className="p-2">
                    {editingId === p.id ? (
                      <div className="space-y-2">
                        <Input
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          placeholder="Caption"
                          className="h-7 text-xs"
                        />
                        <Textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Event description (optional)"
                          rows={2}
                          className="text-xs"
                        />
                        <Select value={editCategory} onValueChange={setEditCategory}>
                          <SelectTrigger className="h-7 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {GALLERY_CATEGORIES.map((c) => (
                              <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="flex gap-1">
                          <Button size="sm" className="h-7 flex-1 gap-1" onClick={() => saveEdit(p.id)}>
                            <Save className="h-3 w-3" /> Save
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7" onClick={() => setEditingId(null)}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs font-medium leading-tight line-clamp-1">{p.caption || "No caption"}</p>
                        {p.description && (
                          <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{p.description}</p>
                        )}
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : null
      )}

      {/* Empty state */}
      {(photos ?? []).length === 0 && (
        <Card className="p-8 text-center border-dashed">
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-accent mb-2">
            <Camera className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium">No gallery photos yet</p>
          <p className="text-xs text-muted-foreground mt-1">Upload images above to populate the gallery on the public site.</p>
        </Card>
      )}
    </div>
  );
}
