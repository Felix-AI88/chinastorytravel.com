"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, Mail } from "lucide-react";
import { trackEvent } from "@/lib/track-client";
import { matchFaq } from "@/lib/faq-match";
import { ChatMessageForm } from "./ChatMessageForm";

type Msg = { role: "user" | "assistant"; content: string };

export function ChatWidget({ whatsapp, email, faqs }: { whatsapp: { number: string; label: string }[]; email: string; faqs: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I can answer common questions about traveling in China and our tours. For anything else, type your question and leave your contact details. A travel advisor replies within 24 hours.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentCount, setSentCount] = useState(0); // visitor messages already delivered to the team
  const endRef = useRef<HTMLDivElement>(null);
  // Braces matter: newer Chrome returns a Promise from scrollIntoView, and React crashes if an effect returns one.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs, open]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const next = [...msgs, { role: "user" as const, content: text.trim() }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    await new Promise((r) => setTimeout(r, 350));
    const hit = matchFaq(text, faqs);
    setMsgs((m) => [
      ...m,
      {
        role: "assistant",
        content: hit
          ? `${hit.a}\n\nWant a personal answer? Send your question to an advisor below.`
          : "A travel advisor can answer that personally. Tell us where to reply below and we'll get back to you within 24 hours.",
      },
    ]);
    setBusy(false);
  }

  const asked = msgs.filter((m) => m.role === "user").map((m) => m.content);
  const unsent = asked.slice(sentCount);

  const quick = ["Do I need a visa?", "How does booking work?", "Are your tours private?", "Best time to visit?"];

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
              <p className="text-xs text-white/70">Quick answers, or leave a message for our team</p>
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
            {!busy && unsent.length > 0 && (
              <ChatMessageForm
                questions={unsent}
                onSent={(text) => {
                  setSentCount(asked.length);
                  setMsgs((m) => [...m, { role: "assistant", content: text }]);
                }}
              />
            )}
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
              {whatsapp.map((w) => (
                <a key={w.number} className="btn-outline !px-3 !py-1.5 text-[13px]" href={`https://wa.me/${w.number}`} target="_blank" rel="noopener" onClick={() => trackEvent("contact", { method: "whatsapp" })}>
                  WhatsApp {w.label === "Hong Kong" ? "HK" : w.label === "China" ? "CN" : w.label}
                </a>
              ))}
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
