"use client";

import { motion } from "framer-motion";
import type { PlanStepDto } from "@/lib/types";

const priorityMeta: Record<string, { label: string; cls: string }> = {
  high: {
    label: "High",
    cls: "border-accent/35 bg-accent/14 text-accent-text",
  },
  medium: {
    label: "Medium",
    cls: "border-line-strong bg-foreground/[0.06] text-foreground/85",
  },
  low: {
    label: "Low",
    cls: "border-line bg-transparent text-muted",
  },
};

export function StepCard({
  step,
  isCurrent,
  pending,
  onToggle,
}: {
  step: PlanStepDto;
  isCurrent: boolean;
  pending: boolean;
  onToggle: (step: PlanStepDto) => void;
}) {
  const p = priorityMeta[step.priority] ?? priorityMeta.medium;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(step.stepNo * 0.05, 0.35) }}
      className={`rounded-2xl border p-5 transition-colors ${
        step.done
          ? "border-line bg-surface/60 opacity-70"
          : isCurrent
            ? "border-accent/50 bg-surface-elevated"
            : "border-line bg-surface hover:border-line-strong"
      }`}
    >
      <div className="flex items-start gap-4">
        <button
          onClick={() => onToggle(step)}
          disabled={pending}
          data-sound="custom"
          aria-label={step.done ? "Mark as not done" : "Mark as done"}
          className={`relative mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all active:scale-95 ${
            step.done
              ? "border-accent bg-accent text-accent-ink"
              : isCurrent
                ? "border-accent bg-accent/15 text-accent-text hover:bg-accent/25"
                : "border-line-strong bg-surface-elevated text-foreground hover:border-foreground/40"
          }`}
        >
          {pending ? (
            <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          ) : step.done ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" className="h-4 w-4">
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <span className="font-mono text-xs font-bold tabular-nums">{step.stepNo}</span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`font-display text-base font-semibold leading-snug ${
                step.done ? "text-muted line-through" : "text-foreground"
              }`}
            >
              {step.title}
            </h3>
            <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${p.cls}`}>
              {p.label}
            </span>
            {isCurrent && !step.done && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-accent/35 bg-accent/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent-text">
                Up next
              </span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted">
            {step.when && <span>{step.when}</span>}
            {step.when && <span className="text-line-strong">·</span>}
            <span className="tabular-nums">~{step.duration} min</span>
          </div>

          {step.how && (
            <p
              className={`mt-3 border-l border-line-strong pl-3 text-sm leading-relaxed ${
                step.done ? "text-muted/70" : "text-muted"
              }`}
            >
              {step.how}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
