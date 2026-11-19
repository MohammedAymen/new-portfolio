"use client";

import { useState } from "react";
import { useEducation, useSaveEducation, useDeleteEducation } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, Pencil, Save, Loader2 } from "lucide-react";
import type { Education as EducationT } from "@/lib/types";
import { toast } from "sonner";

const EMPTY: Partial<EducationT> = {
  institution: "",
  degree: "",
  period: "",
  grade: "",
  description: "",
  order: 0,
};

export function EducationManager() {
  const { data } = useEducation();
  const save = useSaveEducation();
  const del = useDeleteEducation();
  const [editing, setEditing] = useState<Partial<EducationT> | null>(null);

  const submit = async () => {
    if (!editing?.degree?.trim()) {
      toast.error("Degree is required");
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
              <div>
                <h3 className="font-medium text-sm">{e.degree}</h3>
                <div className="text-xs text-muted-foreground">{e.institution} · {e.period}{e.grade ? ` · ${e.grade}` : ""}</div>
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
          <h3 className="font-display font-semibold text-sm">{editing.id ? "Edit" : "New"} education entry</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Degree</Label>
              <Input value={editing.degree ?? ""} onChange={(e) => setEditing({ ...editing, degree: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Institution</Label>
              <Input value={editing.institution ?? ""} onChange={(e) => setEditing({ ...editing, institution: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Period</Label>
              <Input value={editing.period ?? ""} onChange={(e) => setEditing({ ...editing, period: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Grade</Label>
              <Input value={editing.grade ?? ""} onChange={(e) => setEditing({ ...editing, grade: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} />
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
