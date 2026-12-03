"use client";

import { useState } from "react";
import { useLeadership, useSaveLeadership, useDeleteLeadership } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Pencil, Save, Loader2, Video, Link2 } from "lucide-react";
import { LEADERSHIP_CATEGORIES, GALLERY_CATEGORIES } from "@/lib/types";
import type { Leadership } from "@/lib/types";
import { toast } from "sonner";

const EMPTY: Partial<Leadership> = {
  role: "",
  organization: "",
  period: "",
  current: false,
  category: "leadership",
  description: "",
  bullets: [],
  videoUrl: "",
  galleryCategory: null,
  order: 0,
};

export function LeadershipManager() {
  const { data } = useLeadership();
  const save = useSaveLeadership();
  const del = useDeleteLeadership();
  const [editing, setEditing] = useState<Partial<Leadership> | null>(null);

  const submit = async () => {
    if (!editing?.role?.trim()) {
      toast.error("Role is required");
      return;
    }
    try {
      await save.mutateAsync(editing);
      toast.success("Saved");
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  const categoryLabel = (id: string) =>
    LEADERSHIP_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1.5" onClick={() => setEditing({ ...EMPTY })}>
          <Plus className="h-3.5 w-3.5" /> New entry
        </Button>
      </div>

      <div className="space-y-2">
        {(data ?? []).map((l) => (
          <Card key={l.id} className="p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium text-sm">{l.role}</h3>
                  {l.current && <span className="text-[10px] text-[var(--brand-green)] font-mono">current</span>}
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-accent border border-border text-muted-foreground">
                    {categoryLabel(l.category)}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">{l.organization} · {l.period}</div>
                {l.bullets.length > 0 && (
                  <div className="text-[11px] text-muted-foreground mt-1">{l.bullets.length} bullets</div>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(l)}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive" onClick={() => { if (confirm("Delete this entry?")) del.mutateAsync(l.id); }}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
        {(data ?? []).length === 0 && (
          <Card className="p-8 text-center border-dashed">
            <p className="text-sm text-muted-foreground">No leadership entries yet. Click "New entry" to add one.</p>
          </Card>
        )}
      </div>

      {editing && (
        <Card className="p-4 shadow-card space-y-3">
          <h3 className="font-display font-semibold text-sm">{editing.id ? "Edit" : "New"} leadership entry</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Role</Label>
              <Input value={editing.role ?? ""} onChange={(e) => setEditing({ ...editing, role: e.target.value })} placeholder="Team Lead & Instructor" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Organization</Label>
              <Input value={editing.organization ?? ""} onChange={(e) => setEditing({ ...editing, organization: e.target.value })} placeholder="TROSC Student Team" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Period</Label>
              <Input value={editing.period ?? ""} onChange={(e) => setEditing({ ...editing, period: e.target.value })} placeholder="2022 — 2024" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select
                value={editing.category ?? "leadership"}
                onValueChange={(v) => setEditing({ ...editing, category: v as Leadership["category"] })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEADERSHIP_CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1"><Link2 className="h-3 w-3" /> Gallery category</Label>
              <Select
                value={editing.galleryCategory ?? "__none"}
                onValueChange={(v) => setEditing({ ...editing, galleryCategory: v === "__none" ? null : v })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">No gallery</SelectItem>
                  {GALLERY_CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground">Links this entry to its own photo carousel.</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Order</Label>
              <Input type="number" value={editing.order ?? 0} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Bullets (one per line)</Label>
            <Textarea
              value={editing.bullets?.join("\n") ?? ""}
              onChange={(e) => setEditing({ ...editing, bullets: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })}
              rows={5}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1"><Video className="h-3 w-3" /> Video URL (optional — for media appearances)</Label>
            <Input
              value={editing.videoUrl ?? ""}
              onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
              placeholder="https://youtube.com/… or direct video URL"
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <Label className="text-xs">Current role</Label>
            <Switch checked={Boolean(editing.current)} onCheckedChange={(v) => setEditing({ ...editing, current: v })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            <Button size="sm" onClick={submit} disabled={save.isPending} className="gap-1.5">
              {save.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
              Save
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
