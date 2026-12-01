"use client";

import { useState } from "react";
import { useProjects, useSaveProject, useDeleteProject, useMedia } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Pencil, Trash2, Copy, Star, Eye, EyeOff, X, Save, Loader2 } from "lucide-react";
import type { Project } from "@/lib/types";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CATEGORIES = ["AI / ML", "Backend", "Other"];

const EMPTY: Partial<Project> = {
  title: "",
  slug: "",
  shortDescription: "",
  detailedDescription: "",
  problem: "",
  solution: "",
  architecture: "",
  challenges: "",
  results: "",
  features: [],
  technologies: [],
  category: "AI / ML",
  status: "draft",
  featured: false,
  coverImage: null,
  galleryImages: [],
  videoUrls: [],
  demoUrl: "",
  githubUrl: "",
  docsUrl: "",
  order: 0,
};

export function ProjectsManager() {
  const { data: projects, isLoading } = useProjects();
  const save = useSaveProject();
  const del = useDeleteProject();
  const [editing, setEditing] = useState<Partial<Project> | null>(null);
  const [open, setOpen] = useState(false);

  const startNew = () => {
    setEditing({ ...EMPTY });
    setOpen(true);
  };
  const startEdit = (p: Project) => {
    setEditing({ ...p });
    setOpen(true);
  };
  const duplicate = (p: Project) => {
    setEditing({
      ...p,
      id: undefined,
      title: `${p.title} (copy)`,
      slug: "",
      status: "draft",
      featured: false,
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!editing?.title?.trim()) {
      toast.error("Title is required");
      return;
    }
    try {
      await save.mutateAsync(editing);
      toast.success(editing.id ? "Project updated" : "Project created");
      setOpen(false);
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  const remove = async (p: Project) => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try {
      await del.mutateAsync(p.id);
      toast.success("Project deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const toggleStatus = async (p: Project) => {
    try {
      await save.mutateAsync({ ...p, status: p.status === "published" ? "draft" : "published" });
    } catch {
      toast.error("Update failed");
    }
  };

  const toggleFeatured = async (p: Project) => {
    try {
      await save.mutateAsync({ ...p, featured: !p.featured });
    } catch {
      toast.error("Update failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{projects?.length ?? 0} projects</p>
        <Button onClick={startNew} size="sm" className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> New project
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-lg border border-border animate-pulse" />
          ))}
        </div>
      ) : (projects ?? []).length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          No projects yet. Click <b>New project</b> to add one.
        </Card>
      ) : (
        <div className="space-y-2">
          {(projects ?? []).map((p) => (
            <Card key={p.id} className="p-4 shadow-card">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-sm">{p.title}</h3>
                    <Badge variant="outline" className="text-[10px] font-mono">{p.category}</Badge>
                    {p.featured && (
                      <Badge variant="secondary" className="text-[10px] gap-0.5">
                        <Star className="h-2.5 w-2.5 fill-[var(--brand-blue)] text-[var(--brand-blue)]" /> Featured
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{p.shortDescription}</p>
                  <div className="text-[10px] text-muted-foreground mt-1 font-mono">
                    {p.technologies.length} techs · {p.features.length} features · /projects/{p.slug}
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleFeatured(p)} title="Toggle featured">
                    <Star className={cn("h-3.5 w-3.5", p.featured && "fill-[var(--brand-blue)] text-[var(--brand-blue)]")} />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleStatus(p)} title={p.status === "published" ? "Unpublish" : "Publish"}>
                    {p.status === "published" ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => duplicate(p)} title="Duplicate">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(p)} title="Edit">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => remove(p)} title="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Editor dialog */}
      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="max-w-3xl w-[95vw] max-h-[90vh] p-0 gap-0">
          <DialogHeader className="p-6 pb-3 border-b border-border">
            <DialogTitle className="font-display text-lg">
              {editing?.id ? "Edit project" : "New project"}
            </DialogTitle>
            <DialogDescription>
              All fields are editable. Markdown-style plain text supported in long fields.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[calc(90vh-9rem)]">
            <div className="p-6 pt-4 space-y-5">
              {editing && (
                <ProjectForm value={editing} onChange={setEditing} />
              )}
            </div>
          </ScrollArea>
          <div className="p-4 border-t border-border flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => { setOpen(false); setEditing(null); }}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={save.isPending} className="gap-1.5">
              {save.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {save.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProjectForm({ value, onChange }: { value: Partial<Project>; onChange: (v: Partial<Project>) => void }) {
  const set = (patch: Partial<Project>) => onChange({ ...value, ...patch });
  const setStr = (k: keyof Project) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    set({ [k]: e.target.value } as Partial<Project>);

  return (
    <>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Title" required>
          <Input value={value.title ?? ""} onChange={setStr("title")} placeholder="CVMatch — AI Job Matcher" />
        </Field>
        <Field label="Slug" hint="Auto-derived from title if left empty">
          <Input value={value.slug ?? ""} onChange={setStr("slug")} placeholder="cvmatch" />
        </Field>
      </div>

      <Field label="Short description" hint="Shown on the card and the project header">
        <Textarea value={value.shortDescription ?? ""} onChange={setStr("shortDescription")} rows={2} />
      </Field>

      <Field label="Detailed description" hint="The overview paragraph on the project page">
        <Textarea value={value.detailedDescription ?? ""} onChange={setStr("detailedDescription")} rows={4} />
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Problem">
          <Textarea value={value.problem ?? ""} onChange={setStr("problem")} rows={3} />
        </Field>
        <Field label="Solution">
          <Textarea value={value.solution ?? ""} onChange={setStr("solution")} rows={3} />
        </Field>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Technical architecture" hint="Shown in a monospace block">
          <Textarea value={value.architecture ?? ""} onChange={setStr("architecture")} rows={3} className="font-mono text-xs" />
        </Field>
        <Field label="Engineering challenges">
          <Textarea value={value.challenges ?? ""} onChange={setStr("challenges")} rows={3} />
        </Field>
      </div>

      <Field label="Results" hint="Verified outcomes only — leave empty if not measurable">
        <Textarea value={value.results ?? ""} onChange={setStr("results")} rows={2} />
      </Field>

      <ListField
        label="Main features"
        values={value.features ?? []}
        onChange={(features) => set({ features })}
        placeholder="Add a feature and press Enter"
      />
      <ListField
        label="Technologies"
        values={value.technologies ?? []}
        onChange={(technologies) => set({ technologies })}
        placeholder="Add a technology (e.g. FastAPI) and press Enter"
      />

      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Category">
          <Select value={value.category ?? "AI / ML"} onValueChange={(v) => set({ category: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Status">
          <Select value={value.status ?? "draft"} onValueChange={(v) => set({ status: v as Project["status"] })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Order" hint="Lower sorts first">
          <Input type="number" value={value.order ?? 0} onChange={(e) => set({ order: Number(e.target.value) })} />
        </Field>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border p-3">
        <div>
          <div className="text-sm font-medium">Featured project</div>
          <div className="text-xs text-muted-foreground">Featured projects appear first and show a badge</div>
        </div>
        <Switch checked={Boolean(value.featured)} onCheckedChange={(featured) => set({ featured })} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="GitHub URL">
          <Input value={value.githubUrl ?? ""} onChange={setStr("githubUrl")} placeholder="https://github.com/…" />
        </Field>
        <Field label="Live demo URL">
          <Input value={value.demoUrl ?? ""} onChange={setStr("demoUrl")} placeholder="https://…" />
        </Field>
        <Field label="Documentation URL">
          <Input value={value.docsUrl ?? ""} onChange={setStr("docsUrl")} placeholder="https://…" />
        </Field>
      </div>

      <ListField
        label="Video URLs"
        values={value.videoUrls ?? []}
        onChange={(videoUrls) => set({ videoUrls })}
        placeholder="YouTube or direct video URL"
      />
    </>
  );
}

function Field({ label, children, required, hint }: { label: string; children: React.ReactNode; required?: boolean; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ListField({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...values, v]);
    setDraft("");
  };
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
        />
        <Button type="button" variant="outline" size="sm" onClick={add} className="gap-1">
          <Plus className="h-3 w-3" /> Add
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {values.map((v, i) => (
            <Badge key={i} variant="secondary" className="gap-1 font-mono text-[10px] py-1">
              {v}
              <button
                onClick={() => onChange(values.filter((_, idx) => idx !== i))}
                className="ml-1 hover:text-destructive"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
