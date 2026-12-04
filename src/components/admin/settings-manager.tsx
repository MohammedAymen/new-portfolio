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
import { Save, Loader2, Sparkles, KeyRound, Eye, EyeOff } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { toast } from "sonner";
import { useSession } from "@/lib/api";

export function SettingsManager() {
  const { data } = useSettings();
  const save = useSaveSettings();
  const { data: session } = useSession();
  const [value, setValue] = useState<Partial<SiteSettings>>({});
  const [questionsText, setQuestionsText] = useState("");

  // Password change state. Kept local to this component because the change
  // endpoint is separate from the settings endpoint and only the signed-in
  // admin should ever see this card.
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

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

  const submitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Password change failed.");
        return;
      }
      toast.success("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      // The password change incremented tokenVersion, which means this
      // browser's own JWT is now stale too. Reload so NextAuth re-issues a
      // fresh JWT carrying the new tokenVersion.
      setTimeout(() => window.location.reload(), 1500);
    } catch {
      toast.error("Password change failed. Please try again.");
    } finally {
      setChangingPassword(false);
    }
  };

  if (!data) return <div className="text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Account — change password */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary" />
          <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">Account — change password</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Signed in as <span className="font-mono">{session?.email ?? "admin"}</span>. You&apos;ll need your current password to set a new one. Minimum 8 characters. Changing the password signs out every other active session on every browser and device.
        </p>
        <form onSubmit={submitPasswordChange} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="currentPassword" className="text-xs">Current password</Label>
            <div className="relative">
              <Input
                id="currentPassword"
                type={showPasswords ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="pr-9"
              />
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                tabIndex={-1}
              >
                {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="newPassword" className="text-xs">New password</Label>
              <Input
                id="newPassword"
                type={showPasswords ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-xs">Confirm new password</Label>
              <Input
                id="confirmPassword"
                type={showPasswords ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
          </div>
          {newPassword && confirmPassword && newPassword !== confirmPassword && (
            <p className="text-xs text-destructive">New passwords do not match.</p>
          )}
          <Button type="submit" size="sm" disabled={changingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword} className="gap-1.5">
            {changingPassword ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
            Change password
          </Button>
        </form>
      </Card>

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
