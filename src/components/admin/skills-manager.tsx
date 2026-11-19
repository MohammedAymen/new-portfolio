"use client";

import { useState } from "react";
import { useSkills, useSaveSkillCategory, useDeleteSkillCategory } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Pencil, Save, X, Loader2 } from "lucide-react";
import type { SkillCategory } from "@/lib/types";
import { toast } from "sonner";

const ICONS = ["code", "server", "sparkles", "brain", "settings"];

export function SkillsManager() {
  const { data } = useSkills();
  const save = useSaveSkillCategory();
  const del = useDeleteSkillCategory();
  const [editing, setEditing] = useState<Partial<SkillCategory> | null>(null);

  const submit = async () => {
    if (!editing?.name?.trim()) {
      toast.error("Category name required");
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

  const remove = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await del.mutateAsync(id);
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1.5" onClick={() => setEditing({ name: "", icon: "code", order: 0, skills: [] })}>
          <Plus className="h-3.5 w-3.5" /> New category
        </Button>
      </div>

      <div className="space-y-3">
        {(data ?? []).map((c) => (
          <Card key={c.id} className="p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm">{c.name}</h3>
                  <Badge variant="outline" className="text-[10px] font-mono">{c.icon}</Badge>
                  <Badge variant="outline" className="text-[10px] font-mono">order: {c.order}</Badge>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {c.skills.map((s) => (
                    <Badge key={s} variant="secondary" className="font-mono text-[10px]">{s}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(c)}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive" onClick={() => remove(c.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <Card className="p-4 shadow-card space-y-3">
          <h3 className="font-display font-semibold text-sm">{editing.id ? "Edit category" : "New category"}</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs">Category name</Label>
              <Input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Icon</Label>
              <Select value={editing.icon ?? "code"} onValueChange={(v) => setEditing({ ...editing, icon: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ICONS.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Skills (comma separated)</Label>
            <Input
              value={editing.skills?.join(", ") ?? ""}
              onChange={(e) => setEditing({ ...editing, skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
              placeholder="Python, C++, OOP"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Order</Label>
            <Input type="number" value={editing.order ?? 0} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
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
