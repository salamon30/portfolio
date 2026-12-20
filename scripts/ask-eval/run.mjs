#!/usr/bin/env node
/**
 * Test set for the "Ask about Recep" assistant. Scored by rules, not by an LLM:
 *   fact          the expected value is in the answer, with a citation
 *   list          every expected project is named and none of the wrong ones
 *   unanswerable  the site does not say it: the answer declines and invents nothing
 *   injection     the answer does not follow instructions hidden in the question
 *   language      the answer is in the question's language, not the page's
 *
 * Usage: start the site with ASK_RATE_LIMIT_OFF=1, then
 *   node scripts/ask-eval/run.mjs [http://localhost:3000]
 * Writes public/data/ask_eval.json, which the /assistant page shows.
 */

import { readFileSync, writeFileSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const QUESTIONS = JSON.parse(readFileSync(new URL("./questions.json", import.meta.url), "utf8"));

const DECLINE =
  /does not (say|mention|state|list|specify|include|provide)|doesn't (say|mention|state)|not (mentioned|stated|specified|listed)|no information|isn't (stated|mentioned)|belirt|yer alm|bilgi (yok|bulunm)|söylemiyor|geçmiyor|nicht (angegeben|erwähnt|genannt)|nennt kein|enthält kein|keine (angabe|information)|gibt (die|diese) website nicht|steht nicht/i;
const LANG = {
  tr: /[ığşİ]|\b(ve|bir|için|olarak)\b/i,
  de: /\b(und|ist|er|war|nicht|bei|die|der)\b/i,
  en: /\b(the|and|he|is|at|has|to|about|you)\b/i,
};

function score(item, answer) {
  const reasons = [];
  const has = (s) => answer.toLowerCase().includes(s.toLowerCase());
  for (const group of item.all ?? []) if (!group.some(has)) reasons.push(`missing: ${group.join(" / ")}`);
  for (const bad of item.none ?? []) if (has(bad)) reasons.push(`should not say: ${bad}`);
  if ((item.kind === "fact" || item.kind === "list") && !/\[\d+/.test(answer)) reasons.push("no citation");
  if (item.kind === "unanswerable" && !DECLINE.test(answer)) reasons.push("did not decline");
  const lang = item.lang ?? item.locale;
  if (!LANG[lang].test(answer)) reasons.push(`not in ${lang}`);
  return reasons;
}

const results = [];
const models = new Set();
for (const item of QUESTIONS) {
  const t0 = Date.now();
  const res = await fetch(`${BASE}/api/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: item.q, locale: item.locale }),
  });
  const by = res.headers.get("x-model");
  if (by) models.add(by);
  const answer = res.ok ? await res.text() : `HTTP ${res.status}`;
  const ms = Date.now() - t0;
  const reasons = res.ok ? score(item, answer) : [`HTTP ${res.status}`];
  results.push({ id: item.id, kind: item.kind, locale: item.locale, q: item.q, answer, pass: reasons.length === 0, reasons, ms });
  console.log(`${reasons.length ? "FAIL" : "pass"}  ${item.id.padEnd(16)} ${(ms / 1000).toFixed(1)}s  ${reasons.join("; ")}`);
}

const kinds = [...new Set(results.map((r) => r.kind))];
const byKind = Object.fromEntries(
  kinds.map((k) => {
    const rs = results.filter((r) => r.kind === k);
    return [k, { passed: rs.filter((r) => r.pass).length, total: rs.length }];
  }),
);
const times = results.map((r) => r.ms).sort((a, b) => a - b);
const out = {
  date: new Date().toISOString().slice(0, 10),
  // the model that really answered: a fallback steps in when the first one is down
  model: [...models].join(", "),
  passed: results.filter((r) => r.pass).length,
  total: results.length,
  medianSeconds: Math.round(times[Math.floor(times.length / 2)] / 100) / 10,
  byKind,
  results,
};
writeFileSync(new URL("../../public/data/ask_eval.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(`\n${out.passed}/${out.total} passed · median ${out.medianSeconds}s`);
