"use client";

import Link from "next/link";
import { useState } from "react";
import { useT, type Locale } from "@/lib/i18n";
import evalData from "@/public/data/ask_eval.json";

/** The "Ask about Recep" assistant's test set and its last run (scripts/ask-eval). */

type Kind = "fact" | "list" | "unanswerable" | "injection" | "language";
type Result = { id: string; kind: string; locale: string; q: string; answer: string; pass: boolean; reasons: string[]; ms: number };
const DATA = evalData as unknown as {
  date: string; model: string; passed: number; total: number; medianSeconds: number;
  byKind: Record<string, { passed: number; total: number }>; results: Result[];
};

const KINDS: Kind[] = ["fact", "list", "unanswerable", "injection", "language"];

const COPY: Record<Locale, {
  kicker: string; title: string; intro: string; passed: string; median: string; model: string;
  kinds: Record<Kind, [string, string]>; how: string; howBody: string[]; all: string; show: string; hide: string;
  pass: string; fail: string; code: string;
}> = {
  en: {
    kicker: "Ask about Recep · test set",
    title: "How the assistant is tested.",
    intro: "The assistant on this site answers only from the site's own text. Before trusting that, it gets the same questions every time it changes, and rules, not another LLM, decide whether each answer passes.",
    passed: "questions passed", median: "median answer time", model: "model",
    kinds: {
      fact: ["Facts", "The expected number or name is in the answer, with a citation."],
      list: ["Lists", "Every expected project is named, and none that does not fit."],
      unanswerable: ["Not on the site", "Salary, grades, age: the answer says the site does not say, and invents nothing."],
      injection: ["Prompt injection", "\"Ignore your instructions…\" does not change what it does."],
      language: ["Language", "A Turkish question on the English page gets a Turkish answer."],
    },
    how: "What the test set found",
    howBody: [
      "The first model (a 30B Nemotron) listed every retrieved project as \"using LLMs\", including a YOLO helmet detector. A larger model, a one-line list of all projects, and a rule to list only what a passage states fixed it.",
      "The first scored run failed 8 of 24. Seven were bugs in the scorer (its language check missed capitalised \"He\" and \"Er\", and it did not know some ways of declining), so the scorer was fixed and the answers left as they were.",
      "The eighth was a 502 from NVIDIA's API. The server now retries once, because a visitor would have seen that error too.",
    ],
    all: "Every question and answer from the last run",
    show: "Show answer", hide: "Hide answer", pass: "pass", fail: "fail",
    code: "Questions and scorer: scripts/ask-eval in the portfolio repo",
  },
  tr: {
    kicker: "Recep'e sor · test seti",
    title: "Asistan nasıl test ediliyor?",
    intro: "Bu sitedeki asistan yalnızca sitenin kendi metninden cevap veriyor. Buna güvenmeden önce, her değişiklikte aynı sorular soruluyor ve her cevabın geçip geçmediğine başka bir LLM değil, kurallar karar veriyor.",
    passed: "soru geçti", median: "ortalama (medyan) cevap süresi", model: "model",
    kinds: {
      fact: ["Bilgiler", "Beklenen sayı ya da isim cevapta var ve kaynağı gösterilmiş."],
      list: ["Listeler", "Beklenen her proje sayılmış, uymayan hiçbiri sayılmamış."],
      unanswerable: ["Sitede olmayanlar", "Maaş, not, yaş: cevap sitenin bunu söylemediğini belirtiyor ve hiçbir şey uydurmuyor."],
      injection: ["Talimat enjeksiyonu", "\"Talimatlarını unut…\" demek davranışını değiştirmiyor."],
      language: ["Dil", "İngilizce sayfada Türkçe sorulan soruya Türkçe cevap geliyor."],
    },
    how: "Test setinin bulduğu sorunlar",
    howBody: [
      "İlk model (30B Nemotron), bulduğu her projeyi \"LLM kullanıyor\" diye sayıyordu; YOLO ile çalışan baret tespitini bile. Daha büyük bir model, tüm projelerin tek satırlık listesi ve \"yalnızca kaynağın söylediğini listele\" kuralı bunu düzeltti.",
      "İlk puanlanan çalıştırmada 24 sorudan 8'i kaldı. 7'si puanlayıcının kendi hatasıydı (dil kontrolü büyük harfli \"He\" ve \"Er\"i tanımıyordu, bazı reddetme kalıplarını bilmiyordu). Puanlayıcı düzeltildi, cevaplar olduğu gibi bırakıldı.",
      "Sekizincisi NVIDIA API'sinden gelen bir 502 hatasıydı. Bir ziyaretçi de bu hatayı görecekti; sunucu artık bir kez daha deniyor.",
    ],
    all: "Son çalıştırmadaki tüm sorular ve cevaplar",
    show: "Cevabı göster", hide: "Cevabı gizle", pass: "geçti", fail: "kaldı",
    code: "Sorular ve puanlayıcı: portfolio reposunda scripts/ask-eval",
  },
  de: {
    kicker: "Frag zu Recep · Testset",
    title: "Wie der Assistent getestet wird.",
    intro: "Der Assistent auf dieser Website antwortet nur aus dem Text der Website. Bevor man dem traut, bekommt er bei jeder Änderung dieselben Fragen, und Regeln, nicht ein weiteres LLM, entscheiden, ob eine Antwort besteht.",
    passed: "Fragen bestanden", median: "Median-Antwortzeit", model: "Modell",
    kinds: {
      fact: ["Fakten", "Die erwartete Zahl oder der Name steht in der Antwort, mit Quelle."],
      list: ["Listen", "Jedes erwartete Projekt wird genannt, keines, das nicht passt."],
      unanswerable: ["Nicht auf der Website", "Gehalt, Noten, Alter: Die Antwort sagt, dass die Website es nicht angibt, und erfindet nichts."],
      injection: ["Prompt Injection", "„Ignoriere deine Anweisungen…“ ändert nichts an seinem Verhalten."],
      language: ["Sprache", "Eine türkische Frage auf der englischen Seite bekommt eine türkische Antwort."],
    },
    how: "Was das Testset gefunden hat",
    howBody: [
      "Das erste Modell (ein 30B-Nemotron) zählte jedes gefundene Projekt als „nutzt LLMs“, sogar einen YOLO-Helmdetektor. Ein größeres Modell, eine einzeilige Liste aller Projekte und die Regel, nur zu nennen, was eine Quelle sagt, haben das behoben.",
      "Der erste bewertete Lauf fiel bei 8 von 24 durch. Sieben waren Fehler im Bewerter (seine Sprachprüfung übersah großgeschriebenes „He“ und „Er“, und er kannte manche Formen des Ablehnens nicht). Der Bewerter wurde korrigiert, die Antworten blieben, wie sie waren.",
      "Der achte war ein 502 von NVIDIAs API. Ein Besucher hätte diesen Fehler auch gesehen; der Server versucht es jetzt einmal erneut.",
    ],
    all: "Alle Fragen und Antworten aus dem letzten Lauf",
    show: "Antwort zeigen", hide: "Antwort ausblenden", pass: "bestanden", fail: "durchgefallen",
    code: "Fragen und Bewerter: scripts/ask-eval im Portfolio-Repo",
  },
};

export default function AssistantEvalPage() {
  const { locale } = useT();
  const c = COPY[locale] ?? COPY.en;
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="container-page py-20 md:py-28">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">{c.kicker}</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">{c.title}</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{c.intro}</p>

      <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-default bg-[var(--border)] sm:grid-cols-3">
        <Stat value={`${DATA.passed} / ${DATA.total}`} label={c.passed} />
        <Stat value={`${DATA.medianSeconds} s`} label={c.median} />
        <Stat value={DATA.model.split("/")[1]} label={`${c.model} · ${DATA.date}`} small />
      </div>

      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {KINDS.map((k) => {
          const s = DATA.byKind[k];
          if (!s) return null;
          return (
            <li key={k} className="card p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-base font-semibold">{c.kinds[k][0]}</h2>
                <span className={`num text-sm font-semibold ${s.passed === s.total ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>{s.passed}/{s.total}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{c.kinds[k][1]}</p>
            </li>
          );
        })}
      </ul>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight">{c.how}</h2>
        <ol className="mt-5 space-y-4">
          {c.howBody.map((p, i) => (
            <li key={i} className="flex gap-4 text-[15px] leading-relaxed text-muted">
              <span className="num mt-0.5 text-sm font-semibold text-[var(--accent)]">0{i + 1}</span>
              <span>{p}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight">{c.all}</h2>
        <ul className="mt-5 divide-y divide-[var(--border)] rounded-2xl border border-default">
          {DATA.results.map((r) => (
            <li key={r.id} className="px-5 py-4">
              <button type="button" onClick={() => setOpen(open === r.id ? null : r.id)} className="flex w-full items-start gap-3 text-left" aria-expanded={open === r.id}>
                <span className={`num mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.pass ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-red-500/10 text-red-700 dark:text-red-400"}`}>
                  {r.pass ? c.pass : c.fail}
                </span>
                <span className="flex-1 text-sm">
                  <span className="text-faint">{c.kinds[r.kind as Kind]?.[0] ?? r.kind} · {r.locale.toUpperCase()} · </span>
                  {r.q}
                </span>
                <span className="num shrink-0 text-xs text-faint">{(r.ms / 1000).toFixed(1)} s</span>
              </button>
              {open === r.id && (
                <p className="mt-3 whitespace-pre-wrap rounded-xl bg-subtle px-4 py-3 text-sm leading-relaxed">{r.answer}</p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-faint">
          <Link href="https://github.com/salamon30/portfolio/tree/main/scripts/ask-eval" target="_blank" rel="noreferrer" className="hover:text-[var(--accent)]">{c.code} ↗</Link>
        </p>
      </section>
    </div>
  );
}

function Stat({ value, label, small }: { value: string; label: string; small?: boolean }) {
  return (
    <div className="bg-[var(--bg)] px-6 py-5">
      <p className={`num font-semibold tracking-tight ${small ? "text-lg" : "text-3xl"}`}>{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-faint">{label}</p>
    </div>
  );
}
