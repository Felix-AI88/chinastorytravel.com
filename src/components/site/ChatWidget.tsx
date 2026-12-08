"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, Mail } from "lucide-react";
import { trackEvent } from "@/lib/track-client";

type Msg = { role: "user" | "assistant"; content: string };

export function ChatWidget({ whatsapp, email }: { whatsapp: string | null; email: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I can answer common questions about traveling in China and our tours. For a personal plan, a travel advisor replies within 24 hours.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let s = sessionStorage.getItem("cst_chat");
    if (!s) {
      s = crypto.randomUUID();
      sessionStorage.setItem("cst_chat", s);
    }
    setSession(s);
  }, []);
  useEffect(() => endRef.current?.scrollIntoView({ block: "end" }), [msgs, open]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const next = [...msgs, { role: "user" as const, content: text.trim() }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session, messages: next.slice(-10) }),
      });
      const j = await res.json();
      setMsgs((m) => [...m, { role: "assistant", content: j.reply ?? "Sorry, something went wrong. Please email us." }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "Sorry, I couldn't connect. Please email us or use WhatsApp." }]);
    } finally {
      setBusy(false);
    }
  }

  const quick = ["Do I need a visa?", "How does the deposit work?", "Are your tours private?", "Best time to visit?"];

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2 rounded-full bg-pine px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-pine-dark lg:bottom-6"
          aria-label="Open chat"
        >
          <MessageCircle size={18} aria-hidden /> <span className="hidden sm:inline">Questions? Chat with us</span>
        </button>
      )}
      {open && (
        <div role="dialog" aria-label="Chat" className="fixed inset-x-0 bottom-0 z-[55] flex h-[78vh] flex-col border border-line bg-white shadow-2xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:h-[560px] sm:w-[380px]">
          <div className="flex items-center justify-between bg-pine px-4 py-3 text-white">
            <div>
              <p className="font-semibold">Travel help</p>
              <p className="text-xs text-white/70">Automated answers · advisors reply within 24h</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="p-1">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-rice/50 p-4 text-[14px]" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-8 rounded bg-pine px-3 py-2 text-white" : "mr-8 whitespace-pre-line rounded border border-line bg-white px-3 py-2"}>
                {m.content}
              </div>
            ))}
            {busy && <div className="mr-8 rounded border border-line bg-white px-3 py-2 text-stone">Typing…</div>}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {quick.map((q) => (
                  <button key={q} className="rounded-full border border-pine/30 bg-white px-3 py-1 text-[13px] text-pine hover:border-pine" onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="border-t border-line p-3">
            <div className="mb-2 flex gap-2 text-[13px]">
              {whatsapp && (
                <a className="btn-outline !px-3 !py-1.5 text-[13px]" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener" onClick={() => trackEvent("contact", { method: "whatsapp" })}>
                  WhatsApp
                </a>
              )}
              <a className="btn-outline !px-3 !py-1.5 text-[13px]" href={`mailto:${email}`} onClick={() => trackEvent("contact", { method: "email" })}>
                <Mail size={14} /> Email
              </a>
              <Link className="btn-outline !px-3 !py-1.5 text-[13px]" href="/get-a-quote" onClick={() => setOpen(false)}>
                Free quote
              </Link>
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <label htmlFor="chat-input" className="sr-only">Your question</label>
              <input id="chat-input" className="field !py-2" placeholder="Ask a question…" value={input} onChange={(e) => setInput(e.target.value)} maxLength={600} />
              <button className="btn-primary !px-3 !py-2" disabled={busy || !input.trim()} aria-label="Send">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
