"use client";

import { useEffect, useState } from "react";
import { useSettings, useSaveSettings } from "@/lib/api";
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
import { Save, Loader2, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { toast } from "sonner";

export function SettingsManager() {
  const { data } = useSettings();
  const save = useSaveSettings();
  const [value, setValue] = useState<Partial<SiteSettings>>({});
  const [questionsText, setQuestionsText] = useState("");

  useEffect(() => {
    if (data) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(data);
      setQuestionsText(data.suggestedQuestions.join("\n"));
    }
  }, [data]);

  const set = (k: keyof SiteSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValue((v) => ({ ...v, [k]: e.target.value }));

  const submit = async () => {
    const questions = questionsText.split("\n").map((s) => s.trim()).filter(Boolean);
    try {
      await save.mutateAsync({ ...value, suggestedQuestions: questions });
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  if (!data) return <div className="text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-5 max-w-3xl">
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">AI assistant</h3>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <div className="text-sm font-medium">Chatbot enabled</div>
            <div className="text-xs text-muted-foreground">Toggle the floating assistant widget</div>
          </div>
          <Switch checked={Boolean(value.chatbotEnabled)} onCheckedChange={(v) => setValue({ ...value, chatbotEnabled: v })} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Assistant endpoint</Label>
          <Input value={value.chatbotEndpoint ?? ""} onChange={set("chatbotEndpoint")} className="font-mono text-xs" />
          <p className="text-[10px] text-muted-foreground">POST with {"{question, session_id}"} → returns {"{answer}"}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Welcome title</Label>
            <Input value={value.chatbotWelcomeTitle ?? ""} onChange={set("chatbotWelcomeTitle")} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Welcome body</Label>
            <Textarea value={value.chatbotWelcomeBody ?? ""} onChange={set("chatbotWelcomeBody")} rows={2} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Suggested questions (one per line)</Label>
          <Textarea value={questionsText} onChange={(e) => setQuestionsText(e.target.value)} rows={6} />
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">Site</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Default theme</Label>
            <Select value={value.defaultTheme ?? "system"} onValueChange={(v) => setValue({ ...value, defaultTheme: v as SiteSettings["defaultTheme"] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">GitHub username</Label>
            <Input value={value.githubUsername ?? ""} onChange={set("githubUsername")} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Footer text</Label>
          <Input value={value.footerText ?? ""} onChange={set("footerText")} />
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">SEO</h3>
        <div className="space-y-1.5">
          <Label className="text-xs">SEO title</Label>
          <Input value={value.seoTitle ?? ""} onChange={set("seoTitle")} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">SEO description</Label>
          <Textarea value={value.seoDescription ?? ""} onChange={set("seoDescription")} rows={2} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Social preview image URL</Label>
          <Input value={value.socialImage ?? ""} onChange={set("socialImage")} placeholder="/uploads/…" />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={submit} disabled={save.isPending} className="gap-1.5">
          {save.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save settings
        </Button>
      </div>
    </div>
  );
}
