"use client";

import { motion } from "framer-motion";

const item = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08 },
  }),
};

const sections = [
  {
    label: "Working on",
    entries: [
      "M.Eng. coursework in AI for Smart Sensors and Actuators at THD Deggendorf",
      "Looking for a Working Student role in AI, computer vision or data",
    ],
  },
  {
    label: "Recently finished",
    entries: [
      "Turbofan maintenance copilot: remaining-life prediction for jet engines (error 41.9 → 14.2 cycles) and an agent that drafts maintenance tickets for a person to approve",
      "Flight deal alerts: a Telegram bot that checks about 20,000 routes several times a day for unusually cheap fares",
      "A tested assistant for this site: 24 questions in three languages, published with every answer",
      "Evaluating an in-car LLM assistant: how realistic a test needs to be, and how to spend a limited test budget",
      "A question-answering system over research papers that cites the exact page, tested on a held-out set",
      "Siemens Healthineers Robotics & AI Hackathon 2026 in Erlangen: teaching a robot a box handover in simulation",
    ],
  },
  {
    label: "Reading",
    entries: [
      "Designing Data-Intensive Applications — Martin Kleppmann",
      "Deep Learning — Goodfellow, Bengio & Courville",
    ],
  },
  {
    label: "Learning",
    entries: [
      "ROS 2 — autonomous systems coursework",
      "TensorRT — optimising neural nets for edge deployment",
      "German — taking a B1 course",
    ],
  },
  {
    label: "Location",
    entries: [
      "Bavaria, Germany — studying at THD Deggendorf",
      "Just back from Portugal — Lisbon and Faro",
    ],
  },
];

export default function NowPage() {
  return (
    <div className="container-page py-20 md:py-28">
      <div
        className="rise mb-14 max-w-2xl"
      >
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">Now</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
          What I&apos;m up to.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          A snapshot of what is occupying my time right now. Updated manually — last edit December 2026.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((s, si) => (
          <motion.div
            key={s.label}
            custom={si}
            variants={item}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-default bg-[var(--bg)] p-6 shadow-card"
          >
            <p className="mb-4 text-xs uppercase tracking-[0.18em] text-faint">
              {s.label}
            </p>
            <ul className="space-y-2">
              {s.entries.map((e) => (
                <li key={e} className="flex items-start gap-2 text-sm leading-relaxed text-muted">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  {e}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
