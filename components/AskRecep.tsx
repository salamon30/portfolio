"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useT, type Locale } from "@/lib/i18n";

/**
 * "Ask about Recep": a small chat that answers from this site's own content (see /api/ask),
 * streams the answer, and lists the pages it used.
 */

type Source = { n: number; title: string; url: string; links?: { title: string; keys: string[]; url: string }[] };
type Msg = { role: "user" | "assistant"; content: string; raw?: Source[]; sources?: Source[]; error?: boolean };

const COPY: Record<Locale, {
  open: string; title: string; sub: string; placeholder: string; send: string; close: string; sources: string;
  disclaimer: string; tested: string; suggestions: string[]; errors: Record<string, string>; thinking: string;
}> = {
  en: {
    open: "Ask about Recep", title: "Ask about Recep", sub: "Answers come only from this site, with sources.",
    placeholder: "e.g. What has he built with LLMs?", send: "Send", close: "Close", sources: "Sources",
    disclaimer: "An LLM writes the answer from this site's text. It can still be wrong: check the source.",
    tested: "How it is tested →",
    suggestions: ["What are his strongest projects?", "Where has he worked?", "Is he available as a Werkstudent?"],
    errors: { rate_limited: "Too many questions for now. Try again in a few minutes.", not_configured: "The assistant is not set up yet.", default: "Something went wrong. Please try again." },
    thinking: "Reading the site…",
  },
  tr: {
    open: "Recep'e sor", title: "Recep hakkında sor", sub: "Cevaplar yalnızca bu siteden, kaynaklarıyla.",
    placeholder: "ör. LLM'lerle neler yaptı?", send: "Gönder", close: "Kapat", sources: "Kaynaklar",
    disclaimer: "Cevabı bu sitenin metninden bir LLM yazıyor. Yine de hata olabilir: kaynağa bak.",
    tested: "Nasıl test edildi →",
    suggestions: ["En güçlü projeleri hangileri?", "Nerelerde çalıştı?", "Werkstudent olarak müsait mi?"],
    errors: { rate_limited: "Şimdilik çok fazla soru geldi. Birkaç dakika sonra tekrar dene.", not_configured: "Asistan henüz kurulmadı.", default: "Bir şeyler ters gitti. Tekrar dener misin?" },
    thinking: "Site okunuyor…",
  },
  de: {
    open: "Frag zu Recep", title: "Fragen zu Recep", sub: "Antworten nur aus dieser Website, mit Quellen.",
    placeholder: "z. B. Was hat er mit LLMs gebaut?", send: "Senden", close: "Schließen", sources: "Quellen",
    disclaimer: "Ein LLM schreibt die Antwort aus dem Text dieser Website. Sie kann trotzdem falsch sein: Quelle prüfen.",
    tested: "Wie er getestet wird →",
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
    if (inputRef.current) inputRef.current.style.height = "auto";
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
      update((m) => ({ ...m, raw: sources }));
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
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full p-4 text-sm font-medium text-white sm:px-4 sm:py-3 shadow-[0_14px_34px_-12px_var(--accent)] transition-transform hover:-translate-y-0.5"
            style={{ background: "linear-gradient(120deg, var(--accent), var(--accent-2))" }}
          >
            <Sparkle />
            {/* phones: icon only, so the button covers less text */}
            <span className="sr-only sm:not-sr-only">{copy.open}</span>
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
                        <p className={`whitespace-pre-wrap ${m.error ? "text-red-500" : ""}`}>{renderCitations(m.content, m.raw ?? [])}</p>
                      ) : (
                        <p className="flex items-center gap-2 text-muted"><Dots /> {copy.thinking}</p>
                      )}
                      {m.sources && m.sources.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {m.sources.map((s) => (
                            <Link key={`${s.n}-${s.url}`} href={s.url} onClick={() => setOpen(false)} className="inline-flex max-w-full items-center gap-1 rounded-full border border-default px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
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
                  onChange={(e) => {
                    setInput(e.target.value.slice(0, 500));
                    e.target.style.height = "auto";
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 112)}px`;
                  }}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }}
                  rows={1}
                  placeholder={copy.placeholder}
                  className="max-h-28 flex-1 resize-none overflow-hidden bg-transparent py-1 text-sm leading-5 outline-none placeholder:text-faint"
                />
                <button type="submit" disabled={busy || !input.trim()} aria-label={copy.send} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white transition-opacity disabled:opacity-40" style={{ background: "var(--accent)" }}>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
              </div>
              <p className="mt-2 px-1 text-[10.5px] leading-snug text-faint">{copy.disclaimer} <Link href="/assistant" onClick={() => setOpen(false)} className="underline decoration-dotted underline-offset-2 hover:text-[var(--accent)]">{copy.tested}</Link></p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const CITE = /\[(\d+(?:\s*,\s*\d+)*)\]/g;

/**
 * The model cites passages by their retrieval rank ([2], [5]...). Show them renumbered 1, 2, 3
 * in the order they first appear, drop numbers that match no passage, and merge passages that
 * point to the same page.
 */
function numbering(text: string, sources: Source[]): Map<number, number> {
  const byN = new Map(sources.map((s) => [s.n, s]));
  const pageNo = new Map<string, number>();
  const map = new Map<number, number>();
  for (const m of text.matchAll(CITE)) {
    for (const raw of m[1].split(",")) {
      const n = Number(raw.trim());
      const src = byN.get(n);
      if (!src || map.has(n)) continue;
      const key = src.url + "|" + src.title;
      if (!pageNo.has(key)) pageNo.set(key, pageNo.size + 1);
      map.set(n, pageNo.get(key)!);
    }
  }
  return map;
}

/**
 * The chips under an answer and the superscripts in its text, numbered to match. One cited
 * passage can be the project list, which becomes one chip per project the answer names, so a
 * single [n] in the text can stand for a run of chips: it is shown as a range ("2–5").
 */
type Chip = Source & { keys?: string[] };

function layout(text: string, sources: Source[]): { chips: Chip[]; sup: Map<number, number[]> } {
  const map = numbering(text, sources);
  if (!map.size) return { chips: sources.slice(0, 3).map((s, i) => ({ ...s, n: i + 1 })), sup: new Map() };
  const byDisplay = new Map<number, Source>();
  for (const s of sources) {
    const d = map.get(s.n);
    if (d && !byDisplay.has(d)) byDisplay.set(d, s);
  }
  const lower = text.toLocaleLowerCase();
  const chips: Chip[] = [];
  const group = new Map<number, number[]>();
  for (const d of [...byDisplay.keys()].sort((a, b) => a - b)) {
    const s = byDisplay.get(d)!;
    const named = s.links?.filter((l) => l.keys.some((k) => k.length > 3 && lower.includes(k.toLocaleLowerCase()))) ?? [];
    const parts = named.length
      ? named.map((l) => ({ title: l.title, url: l.url, keys: l.keys }))
      : [{ title: s.title, url: s.url, keys: undefined as string[] | undefined }];
    const nums: number[] = [];
    for (const part of parts) {
      const same = chips.find((c) => c.url === part.url && (part.url !== "/" || c.title === part.title));
      if (same) { nums.push(same.n); continue; }
      const chip: Chip = { n: chips.length + 1, title: part.title, url: part.url, keys: part.keys };
      chips.push(chip);
      nums.push(chip.n);
    }
    group.set(d, [...new Set(nums)].sort((a, b) => a - b));
  }
  const sup = new Map<number, number[]>();
  for (const [raw, d] of map) sup.set(raw, group.get(d) ?? []);
  return { chips, sup };
}

const cited = (text: string, sources: Source[]): Source[] =>
  layout(text, sources).chips.map(({ n, title, url }) => ({ n, title, url }));

/** 2,3,4,5 -> "2–5"; 1,3 -> "1,3" */
function ranges(nums: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < nums.length; i++) {
    let j = i;
    while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
    out.push(j - i >= 2 ? `${nums[i]}–${nums[j]}` : nums.slice(i, j + 1).join(","));
    i = j;
  }
  return out.join(",");
}

function renderCitations(text: string, sources: Source[]) {
  const { chips, sup } = layout(text, sources);
  const parts = text.split(/(\s*\[\d+(?:\s*,\s*\d+)*\])/g);
  return parts.map((part, i) => {
    const m = part.match(/^\s*\[(\d+(?:\s*,\s*\d+)*)\]$/);
    if (!m) return part;
    let nums = [...new Set(m[1].split(",").flatMap((n) => sup.get(Number(n.trim())) ?? []))].sort((a, b) => a - b);
    // a citation of the project list: point at the project(s) this sentence actually names
    if (nums.length > 1) {
      const before = (parts[i - 1] ?? "").toLocaleLowerCase();
      const named = nums.filter((n) => chips[n - 1]?.keys?.some((k) => k.length > 3 && before.includes(k.toLocaleLowerCase())));
      if (named.length) nums = named;
    }
    if (!nums.length) return null;
    return <sup key={i} className="num ml-0.5 text-[10px] font-semibold text-[var(--accent)]">{ranges(nums)}</sup>;
  });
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
