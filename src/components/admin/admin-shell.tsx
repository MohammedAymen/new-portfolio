"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderGit2,
  Image as ImageIcon,
  UserCircle2,
  Code2,
  Briefcase,
  GraduationCap,
  Award,
  Users,
  Camera,
  Settings,
  FileText,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "profile", label: "Profile", icon: UserCircle2 },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "leadership", label: "Leadership", icon: Users },
  { id: "gallery", label: "Gallery", icon: Camera },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const { adminTab, setAdminTab, setView } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-border bg-sidebar flex flex-col transition-transform",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground text-xs font-bold">
              MA
            </span>
            <div>
              <div className="text-sm font-semibold leading-tight">Admin</div>
              <div className="text-[10px] text-muted-foreground truncate max-w-[120px]">{session?.email}</div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-7 w-7"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setAdminTab(t.id);
                setMobileOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors",
                adminTab === t.id
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
              )}
            >
              <t.icon className="h-4 w-4 flex-shrink-0" />
              {t.label}
            </button>
          ))}
        </nav>

        <div className="p-2 border-t border-sidebar-border space-y-1">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() => setView("public")}
          >
            <ExternalLink className="h-3.5 w-3.5" /> View public site
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </Button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 lg:ml-64 min-w-0">
        <header className="sticky top-0 z-20 glass-nav border-b border-nav-border">
          <div className="flex items-center justify-between px-4 sm:px-6 h-14">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-8 w-8"
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
              <h1 className="font-display font-semibold capitalize">
                {TABS.find((t) => t.id === adminTab)?.label ?? "Dashboard"}
              </h1>
            </div>
            <a href="/" target="_blank" className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1">
              View site <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
