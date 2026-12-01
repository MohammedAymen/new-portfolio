"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChatMessage } from "@/lib/types";

type View = "public" | "admin";

type State = {
  view: View;
  setView: (v: View) => void;

  /** Active project slug/id when project detail dialog is open. */
  activeProjectId: string | null;
  openProject: (id: string) => void;
  closeProject: () => void;

  /** Chat panel state. */
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  chatMessages: ChatMessage[];
  pushMessage: (m: ChatMessage) => void;
  clearChat: () => void;
  chatSessionId: string | null;
  setChatSessionId: (id: string) => void;

  /** Admin sub-tab. */
  adminTab:
    | "overview"
    | "projects"
    | "media"
    | "profile"
    | "skills"
    | "experience"
    | "education"
    | "certifications"
    | "leadership"
    | "gallery"
    | "settings"
    | "resume";
  setAdminTab: (t: State["adminTab"]) => void;

  /** Mobile nav. */
  mobileNavOpen: boolean;
  setMobileNavOpen: (v: boolean) => void;
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      view: "public",
      setView: (view) => set({ view }),

      activeProjectId: null,
      openProject: (id) => set({ activeProjectId: id }),
      closeProject: () => set({ activeProjectId: null }),

      chatOpen: false,
      setChatOpen: (chatOpen) => set({ chatOpen }),
      chatMessages: [],
      pushMessage: (m) => set((s) => ({ chatMessages: [...s.chatMessages, m] })),
      clearChat: () => set({ chatMessages: [], chatSessionId: null }),
      chatSessionId: null,
      setChatSessionId: (chatSessionId) => set({ chatSessionId }),

      adminTab: "overview",
      setAdminTab: (adminTab) => set({ adminTab }),

      mobileNavOpen: false,
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
    }),
    {
      name: "portfolio-ui",
      partialize: (s) => ({
        view: s.view,
        adminTab: s.adminTab,
        chatSessionId: s.chatSessionId,
      }),
    }
  )
);
