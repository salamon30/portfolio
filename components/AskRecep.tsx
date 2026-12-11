"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useT, type Locale } from "@/lib/i18n";

/**
 * "Ask about Recep": a small chat that answers from this site's own content (see /api/ask),
 * streams the answer, and lists the pages it used.
 */

type Source = { n: number; title: string; url: string };
type Msg = { role: "user" | "assistant"; content: string; sources?: Source[]; error?: boolean };

const COPY: Record<Locale, {
  open: string; title: string; sub: string; placeholder: string; send: string; close: string; sources: string;
  disclaimer: string; suggestions: string[]; errors: Record<string, string>; thinking: string;
}> = {
  en: {
    open: "Ask about Recep", title: "Ask about Recep", sub: "Answers come only from this site, with sources.",
    placeholder: "e.g. What has he built with LLMs?", send: "Send", close: "Close", sources: "Sources",
    disclaimer: "An LLM writes the answer from this site's text. It can still be wrong: check the source.",
    suggestions: ["What are his strongest projects?", "Where has he worked?", "Is he available as a Werkstudent?"],
    errors: { rate_limited: "Too many questions for now. Try again in a few minutes.", not_configured: "The assistant is not set up yet.", default: "Something went wrong. Please try again." },
    thinking: "Reading the site…",
  },
  tr: {
    open: "Recep'e sor", title: "Recep hakkında sor", sub: "Cevaplar yalnızca bu siteden, kaynaklarıyla.",
    placeholder: "ör. LLM'lerle neler yaptı?", send: "Gönder", close: "Kapat", sources: "Kaynaklar",
    disclaimer: "Cevabı bu sitenin metninden bir LLM yazıyor. Yine de hata olabilir: kaynağa bak.",
    suggestions: ["En güçlü projeleri hangileri?", "Nerelerde çalıştı?", "Werkstudent olarak müsait mi?"],
    errors: { rate_limited: "Şimdilik çok fazla soru geldi. Birkaç dakika sonra tekrar dene.", not_configured: "Asistan henüz kurulmadı.", default: "Bir şeyler ters gitti. Tekrar dener misin?" },
    thinking: "Site okunuyor…",
  },
  de: {
    open: "Frag zu Recep", title: "Fragen zu Recep", sub: "Antworten nur aus dieser Website, mit Quellen.",
    placeholder: "z. B. Was hat er mit LLMs gebaut?", send: "Senden", close: "Schließen", sources: "Quellen",
    disclaimer: "Ein LLM schreibt die Antwort aus dem Text dieser Website. Sie kann trotzdem falsch sein: Quelle prüfen.",
    suggestions: ["Was sind seine stärksten Projekte?", "Wo hat er gearbeitet?", "Ist er als Werkstudent verfügbar?"],
    errors: { rate_limited: "Gerade zu viele Fragen. Bitte in ein paar Minuten erneut versuchen.", not_configured: "Der Assistent ist noch nicht eingerichtet.", default: "Etwas ist schiefgelaufen. Bitte erneut versuchen." },
    thinking: "Lese die Website…",
  },
};

export default function AskRecep() {
  const { locale } = useT();
  const copy = COPY[locale] ?? COPY.en;
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Only offer the assistant when the server has its key
  useEffect(() => {
    fetch("/api/ask").then((r) => r.json()).then((d) => setReady(Boolean(d.ready))).catch(() => {});
  }, []);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [msgs]);

  async function ask(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    const history = msgs.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: "user", content: question }, { role: "assistant", content: "" }]);
    const update = (f: (m: Msg) => Msg) => setMsgs((all) => [...all.slice(0, -1), f(all[all.length - 1])]);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, locale, history }),
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        update((m) => ({ ...m, error: true, content: copy.errors[err.error] ?? copy.errors.default }));
        return;
      }
      let sources: Source[] = [];
      try { sources = JSON.parse(decodeURIComponent(res.headers.get("X-Sources") ?? "[]")); } catch { /* none */ }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = dec.decode(value, { stream: true });
        update((m) => ({ ...m, content: m.content + text }));
      }
      update((m) => ({ ...m, sources: cited(m.content, sources) }));
    } catch {
      update((m) => ({ ...m, error: true, content: copy.errors.default }));
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-white shadow-[0_14px_34px_-12px_var(--accent)] transition-transform hover:-translate-y-0.5"
            style={{ background: "linear-gradient(120deg, var(--accent), var(--accent-2))" }}
          >
            <Sparkle />
            {copy.open}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={copy.title}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 z-50 flex max-h-[min(640px,calc(100vh-88px))] flex-col overflow-hidden rounded-2xl border border-default bg-[var(--bg)] shadow-[0_30px_80px_-24px_rgba(15,23,42,.45)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[400px]"
          >
            <div className="flex items-start gap-3 border-b border-default px-4 py-3.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white" style={{ background: "linear-gradient(120deg, var(--accent), var(--accent-2))" }}>
                <Sparkle />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{copy.title}</p>
                <p className="text-xs text-muted">{copy.sub}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={copy.close} className="rounded-full p-1.5 text-muted transition-colors hover:bg-subtle hover:text-[var(--fg)]">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>

            <div ref={list} className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.length === 0 && (
                <div className="space-y-2">
                  {copy.suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => ask(s)} className="block w-full rounded-xl border border-default px-3.5 py-2.5 text-left text-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                  {m.role === "user" ? (
                    <p className="max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 text-sm text-white" style={{ background: "var(--accent)" }}>{m.content}</p>
                  ) : (
                    <div className="text-sm leading-relaxed">
                      {m.content ? (
                        <p className={`whitespace-pre-wrap ${m.error ? "text-red-500" : ""}`}>{renderCitations(m.content)}</p>
                      ) : (
                        <p className="flex items-center gap-2 text-muted"><Dots /> {copy.thinking}</p>
                      )}
                      {m.sources && m.sources.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {m.sources.map((s) => (
                            <Link key={s.n} href={s.url} onClick={() => setOpen(false)} className="inline-flex max-w-full items-center gap-1 rounded-full border border-default px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
                              <span className="num font-semibold">{s.n}</span>
                              <span className="truncate">{s.title}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="border-t border-default p-3">
              <div className="flex items-end gap-2 rounded-xl border border-default px-3 py-2 focus-within:border-[var(--accent)]">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 500))}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }}
                  rows={1}
                  placeholder={copy.placeholder}
                  className="max-h-28 flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-faint"
                />
                <button type="submit" disabled={busy || !input.trim()} aria-label={copy.send} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white transition-opacity disabled:opacity-40" style={{ background: "var(--accent)" }}>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
              </div>
              <p className="mt-2 px-1 text-[10.5px] leading-snug text-faint">{copy.disclaimer}</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Keep the sources the answer cites; if it cites none, show the top three it was given. */
function cited(text: string, sources: Source[]): Source[] {
  const nums = new Set([...text.matchAll(/\[(\d+(?:\s*,\s*\d+)*)\]/g)].flatMap((m) => m[1].split(",").map((n) => Number(n.trim()))));
  const picked = nums.size ? sources.filter((s) => nums.has(s.n)) : sources.slice(0, 3);
  const seen = new Set<string>();
  return picked.filter((s) => (seen.has(s.url + s.title) ? false : (seen.add(s.url + s.title), true)));
}

function renderCitations(text: string) {
  return text.split(/(\[\d+(?:\s*,\s*\d+)*\])/g).map((part, i) =>
    /^\[\d+(?:\s*,\s*\d+)*\]$/.test(part) ? (
      <sup key={i} className="num ml-0.5 text-[10px] font-semibold text-[var(--accent)]">{part.slice(1, -1).replace(/\s+/g, "")}</sup>
    ) : (
      part
    ),
  );
}

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
      <path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 2.5zm6.5 12l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6z" />
    </svg>
  );
}

function Dots() {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  );
}
