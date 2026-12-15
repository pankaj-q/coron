"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { PlanDto } from "@/lib/types";

function MiniRing({ percent }: { percent: number }) {
  const r = 19;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);
  return (
    <div className="relative h-12 w-12 shrink-0">
      <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(244,243,238,0.1)" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="#d4a853"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-mono text-[10px] font-bold tabular-nums text-[#f4f3ee]">
        {percent}%
      </span>
    </div>
  );
}

function priorityCount(steps: PlanDto["steps"]) {
  return {
    high: steps.filter((s) => s.priority === "high").length,
    medium: steps.filter((s) => s.priority === "medium").length,
    low: steps.filter((s) => s.priority === "low").length,
  };
}

export function PlanCard({ plan, index }: { plan: PlanDto; index: number }) {
  const done = plan.steps.filter((s) => s.done).length;
  const percent = plan.steps.length ? Math.round((done / plan.steps.length) * 100) : 0;
  const p = priorityCount(plan.steps);

  const dateLabel = new Date(plan.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
    >
      <Link
        href={`/dashboard/plans/${plan.id}`}
        className="group flex h-full flex-col justify-between rounded-2xl border border-[#f4f3ee]/[0.08] bg-[#111115] p-5 transition-colors hover:border-[#d4a853]/40 hover:bg-[#17171c]"
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#9b9992]">
                <span>{dateLabel}</span>
                {plan.deadline && (
                  <span className="truncate rounded border border-[#d4a853]/25 bg-[#d4a853]/10 px-2 py-0.5 normal-case tracking-normal text-[#d4a853]">
                    {plan.deadline}
                  </span>
                )}
              </div>
              <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-[#f4f3ee]">
                {plan.title}
              </h3>
            </div>
            <MiniRing percent={percent} />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs text-[#9b9992]">
            <span className="font-mono tabular-nums">
              {done}/{plan.steps.length} steps
            </span>
            <span className="text-[#f4f3ee]/20">·</span>
            <span className="font-mono tabular-nums">
              {plan.totalMinutes ? `~${Math.max(1, Math.round(plan.totalMinutes / 60))}h` : "—"}
            </span>
            <div className="ml-auto flex items-center gap-1.5">
              {p.high > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-[#d4a853]/12 px-1.5 py-0.5 font-mono text-[10px] text-[#d4a853]">
                  H:{p.high}
                </span>
              )}
              {p.medium > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-[#f4f3ee]/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#f4f3ee]/80">
                  M:{p.medium}
                </span>
              )}
              {p.low > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-[#f4f3ee]/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#9b9992]">
                  L:{p.low}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#f4f3ee]/[0.06] pt-3.5">
          <span className="text-xs font-medium text-[#d4a853]">
            {percent === 100 ? "Completed" : "Open plan"}
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-4 w-4 text-[#9b9992] transition-transform group-hover:translate-x-0.5 group-hover:text-[#f4f3ee]"
          >
            <path d="M5 12h14m0 0l-6-6m6 6l-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Link>
    </motion.div>
  );
}
