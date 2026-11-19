"use client";

import { useState } from "react";
import { useCertifications, useSaveCertification, useDeleteCertification } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, Pencil, Save, Loader2 } from "lucide-react";
import type { Certification } from "@/lib/types";
import { toast } from "sonner";

const EMPTY: Partial<Certification> = {
  name: "",
  issuer: "",
  date: "",
  url: "",
  order: 0,
};

export function CertificationsManager() {
  const { data } = useCertifications();
  const save = useSaveCertification();
  const del = useDeleteCertification();
  const [editing, setEditing] = useState<Partial<Certification> | null>(null);

  const submit = async () => {
    if (!editing?.name?.trim()) {
      toast.error("Name is required");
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
          <Plus className="h-3.5 w-3.5" /> New certification
        </Button>
      </div>
      <div className="space-y-2">
        {(data ?? []).map((c) => (
          <Card key={c.id} className="p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-medium text-sm">{c.name}</h3>
                <div className="text-xs text-muted-foreground">{c.issuer}{c.date ? ` · ${c.date}` : ""}</div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(c)}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive" onClick={() => { if (confirm("Delete?")) del.mutateAsync(c.id); }}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <Card className="p-4 shadow-card space-y-3">
          <h3 className="font-display font-semibold text-sm">{editing.id ? "Edit" : "New"} certification</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Name</Label>
              <Input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Issuer</Label>
              <Input value={editing.issuer ?? ""} onChange={(e) => setEditing({ ...editing, issuer: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Date</Label>
              <Input value={editing.date ?? ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">URL</Label>
              <Input value={editing.url ?? ""} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />
            </div>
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
