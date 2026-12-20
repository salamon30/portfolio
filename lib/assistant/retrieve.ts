/**
 * BM25 over the site's passages. The corpus is small (about a hundred passages), so a keyword
 * ranker is fast, needs no embedding calls, and is easy to check. Each passage is matched on its
 * EN + TR + DE text together, so the question's language does not matter.
 */

import { PASSAGES, type Passage } from "./corpus";

const STOP = new Set(
  ("a an and are as at be by did do does for from has have he his how i in is it its me my of on or " +
    "the their this to was what when where which who why with you your recep recep's uzun ulaş " +
    "bir bu da de ve ile mi mı mu mü ne nasıl neden hangi için onun o ki gibi daha çok en " +
    "der die das und ist ein eine er sein was wie wo wer mit von zu im in den dem des hat")
    .split(" "),
);

export function tokens(s: string): string[] {
  return s
    .toLocaleLowerCase("tr")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // ç→c, ş→s, ü→u ... so "calisti" matches "çalıştı"
    .replace(/ı/g, "i")
    .split(/[^\p{L}\p{N}@.+#-]+/u)
    .map((t) => t.replace(/^[.\-]+|[.\-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t));
}

type Doc = { p: Passage; tf: Map<string, number>; len: number };
const DOCS: Doc[] = PASSAGES.map((p) => {
  const tf = new Map<string, number>();
  const toks = tokens(`${p.title.en} ${p.title.tr} ${p.text.en} ${p.text.tr} ${p.text.de}`);
  for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { p, tf, len: toks.length };
});
const AVG = DOCS.reduce((s, d) => s + d.len, 0) / DOCS.length;
const DF = new Map<string, number>();
for (const d of DOCS) for (const t of d.tf.keys()) DF.set(t, (DF.get(t) ?? 0) + 1);

/** Prefix match for longer words, so "projeleri" finds "proje" and "detection" finds "detect". */
function termFreq(d: Doc, q: string): number {
  const exact = d.tf.get(q) ?? 0;
  if (exact || q.length < 5) return exact;
  let n = 0;
  const stem = q.slice(0, Math.max(5, q.length - 3));
  for (const [t, c] of d.tf) if (t.startsWith(stem)) n += c * 0.7;
  return n;
}

// Broad questions name a topic, not its words ("where did he work?" has no company in it):
// add the words that topic's passages use, in any of the three languages.
const INTENTS: [RegExp, string][] = [
  [/work|job|compan|employ|experience|intern|career|calis|sirket|is deneyimi|deneyim|staj|kariyer|arbeit|firma|praktik|erfahrung|beruf/,
    "intern internship trainee analyst coach vodafone kpmg astay work"],
  [/stud|educat|degree|universit|school|master|bachelor|okul|egitim|universite|lisans|mezun|studium|hochschule|abschluss/,
    "m.eng b.sc university degree deggendorf kadir engineering education"],
  [/skill|stack|tool|tech|framework|language|program|yetenek|beceri|teknoloji|arac|kenntnis|fahigkeit|werkzeug/,
    "python pytorch yolov8 opencv rag langgraph docker sql fastapi tech"],
  // "reach him", not "what error did the model reach"
  [/contact|email|mail|reach (?:him|out|you|recep|ulaş)|hire|linkedin|iletisim|ulas|kontakt|erreich/, "email linkedin github contact cv"],
  [/travel|countr|visit|trip|gez|ulke|seyahat|reise|land|besucht/, "travel countries visited cities"],
];

export function retrieve(question: string, k = 6): Passage[] {
  const plain = tokens(question).join(" ");
  const extra = INTENTS.filter(([re]) => re.test(`${plain} | ${question.toLowerCase()}`)).map(([, words]) => words).join(" ");
  const q = [...new Set(tokens(`${question} ${extra}`))];
  const N = DOCS.length;
  const k1 = 1.4;
  const b = 0.7;
  const scored = DOCS.map((d) => {
    let s = 0;
    for (const t of q) {
      const f = termFreq(d, t);
      if (!f) continue;
      const df = DF.get(t) ?? 1;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / AVG)));
    }
    return { p: d.p, s };
  })
    .filter((x) => x.s > 0)
    .sort((a, b2) => b2.s - a.s)
    // passages far below the best match only tempt the model to list them
    .filter((x, _i, all) => x.s >= all[0].s * 0.4)
    .slice(0, k)
    .map((x) => x.p);
  // questions about projects in general get the one-line list of all projects
  if (/project|proje|projekt/.test(plain) && !scored.some((p) => p.id === "projects-index")) {
    scored.splice(1, 0, PASSAGES.find((p) => p.id === "projects-index")!);
    scored.length = Math.min(scored.length, k);
  }
  // the profile is always there, so "who is he?" and "is he available?" work
  const profile = PASSAGES.find((p) => p.id === "profile")!;
  return scored.some((p) => p.id === "profile") ? scored : [profile, ...scored.slice(0, k - 1)];
}
