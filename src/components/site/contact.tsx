"use client";

import { useState } from "react";
import { Section, SectionHeading } from "./section";
import { GithubCard } from "./github-card";
import { useProfile } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, Phone, Linkedin, Github, MapPin, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export function Contact() {
  const { data: profile } = useProfile();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to send");
      setSent(true);
      if (data.mailto) {
        window.location.href = data.mailto;
      }
      toast.success("Message ready — your email client should open.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const contactItems = [
    profile?.email && { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    profile?.phone && { icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    profile?.linkedin && { icon: Linkedin, label: "LinkedIn", value: "Mohamed Ayman", href: profile.linkedin },
    profile?.github && { icon: Github, label: "GitHub", value: "@MohammedAymen", href: profile.github },
    profile?.location && { icon: MapPin, label: "Location", value: profile.location, href: null },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href: string | null }[];

  return (
    <Section id="contact" className="bg-surface/40">
      <SectionHeading
        eyebrow="Contact"
        title="Let's build something."
        description="Open to backend, AI engineering, and full-stack roles. The fastest way to reach me is email."
      />

      <div className="mt-10 grid lg:grid-cols-12 gap-6">
        {/* Contact info + GitHub */}
        <div className="lg:col-span-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            {contactItems.map((c) => (
              <div key={c.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
                <c.icon className="h-4 w-4 text-primary mb-2" />
                <div className="text-xs text-muted-foreground">{c.label}</div>
                {c.href ? (
                  <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="text-sm font-medium hover:text-primary transition-colors break-all">
                    {c.value}
                  </a>
                ) : (
                  <div className="text-sm font-medium">{c.value}</div>
                )}
              </div>
            ))}
          </div>

          <GithubCard />
        </div>

        {/* Contact form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            {sent ? (
              <div className="py-12 text-center animate-fade-in">
                <CheckCircle2 className="h-10 w-10 text-[var(--brand-green)] mx-auto mb-3" />
                <h3 className="font-display text-lg font-semibold">Message ready</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                  Your email client should have opened with the message pre-filled. If not, email me directly at {profile?.email}.
                </p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => { setSent(false); setName(""); setEmail(""); setMessage(""); }}>
                  Send another
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} placeholder="Your name" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={160} placeholder="you@company.com" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    maxLength={4000}
                    rows={5}
                    placeholder="What are you building? What role are you hiring for?"
                  />
                </div>
                <Button type="submit" disabled={sending} className="w-full gap-2">
                  <Send className="h-4 w-4" />
                  {sending ? "Preparing message…" : "Send message"}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Opens your email client pre-filled. No data stored on this server.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
