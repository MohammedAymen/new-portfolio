"use client";

import { useEffect, useState } from "react";
import { useProfile, useSaveProfile } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import type { Profile } from "@/lib/types";
import { toast } from "sonner";

export function ProfileManager() {
  const { data } = useProfile();
  const save = useSaveProfile();
  const [value, setValue] = useState<Partial<Profile>>({});

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data) setValue(data);
  }, [data]);

  const set = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValue((v) => ({ ...v, [k]: e.target.value }));

  const submit = async () => {
    try {
      await save.mutateAsync(value);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  if (!data) return <div className="text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-5 max-w-3xl">
      <Card className="p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">Identity</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Name"><Input value={value.name ?? ""} onChange={set("name")} /></Field>
          <Field label="Title"><Input value={value.title ?? ""} onChange={set("title")} /></Field>
          <Field label="Location"><Input value={value.location ?? ""} onChange={set("location")} /></Field>
          <Field label="Availability"><Input value={value.availability ?? ""} onChange={set("availability")} placeholder="Open to new opportunities" /></Field>
          <Field label="Profile image URL" hint="Upload first in Media, then paste the URL here">
            <Input value={value.profileImage ?? ""} onChange={set("profileImage")} placeholder="/uploads/…" />
          </Field>
        </div>
        <Field label="Bio (long form)">
          <Textarea value={value.bio ?? ""} onChange={set("bio")} rows={4} />
        </Field>
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">Hero section</h3>
        <Field label="Hero headline">
          <Input value={value.heroHeadline ?? ""} onChange={set("heroHeadline")} />
        </Field>
        <Field label="Hero subline">
          <Textarea value={value.heroSubline ?? ""} onChange={set("heroSubline")} rows={3} />
        </Field>
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">Contact</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Email"><Input type="email" value={value.email ?? ""} onChange={set("email")} /></Field>
          <Field label="Phone"><Input value={value.phone ?? ""} onChange={set("phone")} /></Field>
          <Field label="LinkedIn URL"><Input value={value.linkedin ?? ""} onChange={set("linkedin")} /></Field>
          <Field label="GitHub URL"><Input value={value.github ?? ""} onChange={set("github")} /></Field>
          <Field label="Portfolio URL"><Input value={value.portfolio ?? ""} onChange={set("portfolio")} /></Field>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={submit} disabled={save.isPending} className="gap-1.5">
          {save.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save profile
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
      {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
