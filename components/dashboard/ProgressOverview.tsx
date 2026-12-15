"use client";

import { motion } from "framer-motion";

function BigRing({ percent }: { percent: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--line-strong)" strokeWidth="7" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="font-display text-xl font-semibold tabular-nums text-foreground">
          {percent}%
        </span>
      </div>
    </div>
  );
}

export function ProgressOverview({
  doneSteps,
  totalSteps,
  completedPlans,
  totalPlans,
}: {
  doneSteps: number;
  totalSteps: number;
  completedPlans: number;
  totalPlans: number;
}) {
  const percent = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-foreground">Overall progress</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-text">
          Summary
        </span>
      </div>

      <div className="my-6 flex items-center gap-5">
        <BigRing percent={percent} />
        <div>
          <p className="font-display text-2xl font-semibold tabular-nums text-foreground">
            {doneSteps}
            <span className="text-muted">/{totalSteps}</span>
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">
            Steps completed
          </p>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-line pt-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted">Plans finished</span>
          <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
            {completedPlans}/{totalPlans}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted">Completion rate</span>
          <span className="font-mono text-xs font-semibold tabular-nums text-accent-text">
            {totalSteps ? `${percent}%` : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
