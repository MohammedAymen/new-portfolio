"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { useSettings } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import {
  MessageCircle,
  X,
  Send,
  Trash2,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Bot,
  User,
} from "lucide-react";
import { toast } from "sonner";

let msgId = 0;
function newId() {
  return `m-${Date.now()}-${msgId++}`;
}

export function Chatbot() {
  const { data: settings } = useSettings();
  const {
    chatOpen,
    setChatOpen,
    chatMessages,
    pushMessage,
    clearChat,
    chatSessionId,
    setChatSessionId,
  } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Welcome message when first opened.
  useEffect(() => {
    if (chatOpen && chatMessages.length === 0 && settings) {
      pushMessage({
        id: newId(),
        role: "assistant",
        content: `${settings.chatbotWelcomeTitle}\n\n${settings.chatbotWelcomeBody}`,
        ts: Date.now(),
      });
    }
  }, [chatOpen, settings, chatMessages.length, pushMessage]);

  // Auto-scroll on new messages.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, loading]);

  // Focus input when opened.
  useEffect(() => {
    if (chatOpen) inputRef.current?.focus();
  }, [chatOpen]);

  if (!settings?.chatbotEnabled) return null;

  const send = async (text?: string, isRetry = false) => {
    const question = (text ?? input).trim();
    if (!question || loading) return;
    setInput("");
    setError(null);

    const userMsg: ChatMessage = {
      id: newId(),
      role: "user",
      content: question,
      ts: Date.now(),
    };
    pushMessage(userMsg);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          session_id: chatSessionId ?? undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.answer) {
        // If the backend reports a cold-start and this is the first attempt,
        // automatically retry once after a short delay so the visitor doesn't
        // have to click "Retry" themselves the first time.
        if (data.coldStart && !isRetry) {
          pushMessage({
            id: newId(),
            role: "assistant",
            content:
              "The assistant is warming up on Hugging Face Spaces — retrying in 5 seconds…",
            ts: Date.now(),
            error: false,
          });
          setLoading(false);
          setTimeout(() => {
            void send(question, true);
          }, 5000);
          return;
        }
        throw new Error(data.error ?? "Assistant did not respond. Try again.");
      }
      if (data.session_id && !chatSessionId) setChatSessionId(data.session_id);
      pushMessage({
        id: newId(),
        role: "assistant",
        content: data.answer,
        ts: Date.now(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reach assistant.";
      setError(msg);
      pushMessage({
        id: newId(),
        role: "assistant",
        content: `I couldn't answer that just now — ${msg}`,
        ts: Date.now(),
        error: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const retryLast = () => {
    // Find last user message and re-send.
    const lastUser = [...chatMessages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      // Remove the error message that follows it.
      const idx = chatMessages.findIndex((m) => m.id === lastUser.id);
      const next = chatMessages[idx + 1];
      if (next?.error) {
        // We can't remove from store directly; just resend — duplicates are acceptable.
      }
      send(lastUser.content);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className={cn(
          "fixed bottom-5 right-5 z-40 grid place-items-center h-14 w-14 rounded-full shadow-card-hover transition-all",
          "bg-foreground text-background hover:scale-105 active:scale-95",
          chatOpen && "rotate-90"
        )}
        aria-label={chatOpen ? "Close assistant" : "Open AI assistant"}
      >
        {chatOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        {!chatOpen && (
          <span className="absolute -top-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-[var(--brand-purple)] text-[10px] text-white font-bold">
            <Sparkles className="h-3 w-3" />
          </span>
        )}
      </button>

      {/* Chat window */}
      {chatOpen && (
        <div className="fixed bottom-24 right-5 z-40 w-[calc(100vw-2.5rem)] sm:w-96 max-h-[70vh] animate-scale-in origin-bottom-right">
          <div className="flex flex-col rounded-2xl border border-border bg-card shadow-card-hover overflow-hidden h-full max-h-[70vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gradient-to-r from-[var(--brand-purple)]/10 via-transparent to-[var(--brand-cyan)]/10">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[var(--brand-cyan)] to-[var(--brand-purple)] text-white">
                  <Bot className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-sm font-semibold leading-tight">AI Assistant</div>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-green)]" />
                    Powered by Personal AI Agent
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full"
                  onClick={() => {
                    clearChat();
                    setError(null);
                    toast.success("Conversation cleared");
                  }}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 min-h-0" ref={scrollRef as never}>
              <div className="p-3 space-y-3">
                {chatMessages.map((m) => (
                  <MessageBubble key={m.id} message={m} onRetry={retryLast} />
                ))}
                {loading && <TypingIndicator />}
              </div>
            </ScrollArea>

            {/* Suggested questions (only when few messages) */}
            {chatMessages.length <= 1 && settings.suggestedQuestions.length > 0 && (
              <div className="px-3 pb-2 border-t border-border pt-2">
                <div className="text-[10px] text-muted-foreground mb-1.5 font-mono uppercase tracking-wider">Try asking</div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto scrollbar-thin">
                  {settings.suggestedQuestions.slice(0, 5).map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      disabled={loading}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-accent border border-border hover:bg-primary/10 hover:border-primary/30 transition-colors text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="border-t border-border p-3 bg-card">
              {error && (
                <div className="mb-2 flex items-center gap-2 text-[11px] text-amber-600 dark:text-amber-400">
                  <AlertCircle className="h-3 w-3 flex-shrink-0" />
                  <span className="flex-1 truncate">{error}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-[11px] gap-1"
                    onClick={retryLast}
                    disabled={loading}
                  >
                    <RefreshCw className="h-3 w-3" /> Retry
                  </Button>
                </div>
              )}
              <div className="flex items-end gap-2">
                <Textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  placeholder="Ask about Mohamed's projects, skills…"
                  rows={1}
                  maxLength={1000}
                  className="resize-none min-h-[40px] max-h-24 text-sm scrollbar-thin"
                />
                <Button
                  size="icon"
                  className="h-10 w-10 flex-shrink-0"
                  onClick={() => send()}
                  disabled={!input.trim() || loading}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="text-[10px] text-muted-foreground mt-1 text-center">
                Press Enter to send · Shift+Enter for newline
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MessageBubble({ message, onRetry }: { message: ChatMessage; onRetry: () => void }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-2", isUser ? "flex-row-reverse" : "flex-row")}>
      <span
        className={cn(
          "grid h-7 w-7 place-items-center rounded-full flex-shrink-0",
          isUser ? "bg-foreground text-background" : "bg-gradient-to-br from-[var(--brand-cyan)] to-[var(--brand-purple)] text-white"
        )}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
      </span>
      <div
        className={cn(
          "rounded-2xl px-3 py-2 text-sm max-w-[80%] leading-relaxed",
          isUser
            ? "bg-foreground text-background rounded-tr-sm"
            : message.error
              ? "bg-amber-500/10 border border-amber-500/30 text-foreground rounded-tl-sm"
              : "bg-accent border border-border text-foreground rounded-tl-sm"
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        {message.error && (
          <button
            onClick={onRetry}
            className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[var(--brand-cyan)] to-[var(--brand-purple)] text-white flex-shrink-0">
        <Bot className="h-3.5 w-3.5" />
      </span>
      <div className="rounded-2xl rounded-tl-sm bg-accent border border-border px-3 py-3">
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground typing-dot" style={{ animationDelay: "0s" }} />
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground typing-dot" style={{ animationDelay: "0.2s" }} />
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground typing-dot" style={{ animationDelay: "0.4s" }} />
        </div>
      </div>
    </div>
  );
}
