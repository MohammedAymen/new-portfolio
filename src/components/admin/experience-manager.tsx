"use client";

import { useState } from "react";
import { useExperiences, useSaveExperience, useDeleteExperience } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Pencil, Save, X, Loader2 } from "lucide-react";
import type { Experience as ExperienceT } from "@/lib/types";
import { toast } from "sonner";

const EMPTY: Partial<ExperienceT> = {
  role: "",
  organization: "",
  period: "",
  current: false,
  description: "",
  bullets: [],
  order: 0,
};

export function ExperienceManager() {
  const { data } = useExperiences();
  const save = useSaveExperience();
  const del = useDeleteExperience();
  const [editing, setEditing] = useState<Partial<ExperienceT> | null>(null);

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

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1.5" onClick={() => setEditing({ ...EMPTY })}>
          <Plus className="h-3.5 w-3.5" /> New entry
        </Button>
      </div>

      <div className="space-y-2">
        {(data ?? []).map((e) => (
          <Card key={e.id} className="p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium text-sm">{e.role}</h3>
                  {e.current && <span className="text-[10px] text-[var(--brand-green)] font-mono">current</span>}
                </div>
                <div className="text-xs text-muted-foreground">{e.organization} · {e.period}</div>
                {e.bullets.length > 0 && (
                  <div className="text-[11px] text-muted-foreground mt-1">{e.bullets.length} bullets</div>
                )}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(e)}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive" onClick={() => { if (confirm("Delete?")) del.mutateAsync(e.id); }}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <Card className="p-4 shadow-card space-y-3">
          <h3 className="font-display font-semibold text-sm">{editing.id ? "Edit" : "New"} experience</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Role</Label>
              <Input value={editing.role ?? ""} onChange={(e) => setEditing({ ...editing, role: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Organization</Label>
              <Input value={editing.organization ?? ""} onChange={(e) => setEditing({ ...editing, organization: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Period</Label>
              <Input value={editing.period ?? ""} onChange={(e) => setEditing({ ...editing, period: e.target.value })} placeholder="2025 — Present" />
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
