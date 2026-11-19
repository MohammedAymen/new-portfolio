"use client";

import { useRef, useState } from "react";
import { useProfile, useUploadResume } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Upload, FileText, Loader2, ExternalLink, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export function ResumeManager() {
  const { data: profile } = useProfile();
  const upload = useUploadResume();
  const inputRef = useRef<HTMLInputElement>(null);
  const [label, setLabel] = useState(profile?.resumeLabel ?? "Mohamed_Ayman_Salem_CV.pdf");

  const handleFile = async (file: File | null) => {
    if (!file) return;
    try {
      await upload.mutateAsync({ file, label: label || file.name });
      toast.success("Resume replaced");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <Card className="p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">Current resume</h3>
        {profile?.resumeUrl ? (
          <div className="flex items-center gap-3 rounded-lg border border-border p-4">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-primary">
              <FileText className="h-5 w-5" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{profile.resumeLabel ?? "Resume"}</div>
              <div className="text-xs text-muted-foreground truncate font-mono">{profile.resumeUrl}</div>
            </div>
            <Button asChild size="sm" variant="outline" className="gap-1">
              <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
                Open <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">No resume uploaded yet.</div>
        )}
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">Replace resume</h3>
        <div className="space-y-1.5">
          <Label className="text-xs">Display label</Label>
          <Input value={label} onChange={(e) => setLabel(e.target.value)} />
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0] ?? null); }}
          className="rounded-xl border-2 border-dashed border-border bg-card p-6 text-center"
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
          <div className="mx-auto h-10 w-10 rounded-full bg-accent grid place-items-center mb-2">
            <Upload className="h-4 w-4 text-primary" />
          </div>
          <p className="text-sm">Drop a PDF here or click to browse</p>
          <p className="text-xs text-muted-foreground mt-1">Max 8MB · replaces the current resume</p>
          <Button variant="outline" size="sm" className="mt-3 gap-1.5" onClick={() => inputRef.current?.click()} disabled={upload.isPending}>
            {upload.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {upload.isPending ? "Uploading…" : "Select PDF"}
          </Button>
        </div>

        {profile?.resumeUrl && (
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--brand-green)] mt-0.5 flex-shrink-0" />
            <span>The public site always points to the latest uploaded resume. The previous file is removed from storage when replaced.</span>
          </div>
        )}
      </Card>
    </div>
  );
}
