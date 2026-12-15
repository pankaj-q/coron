"use client";

import { useEffect, useState } from "react";

type StepPreview = {
  priority: "HIGH" | "MED" | "LOW";
  when: string;
  title: string;
  duration: string;
};

const sampleSteps: StepPreview[] = [
  { priority: "HIGH", when: "Today 18:00", title: "Define positioning & core case studies", duration: "90m" },
  { priority: "HIGH", when: "Tomorrow 09:00", title: "Design & build responsive hero layout", duration: "120m" },
  { priority: "MED", when: "Thu 19:30", title: "Gather client quotes & metrics", duration: "45m" },
  { priority: "LOW", when: "Fri 17:00", title: "Final QA & publish live domain", duration: "30m" },
];

export function TerminalDemo() {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleCount((prev) => (prev >= sampleSteps.length ? 0 : prev + 1));
    }, 1100);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-sm">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          Plan Preview
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent-text">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          4 steps · ~4.8h
        </span>
      </div>

      <div className="border-b border-line bg-surface-elevated/60 px-5 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Input goal</p>
        <p className="mt-1 text-sm font-medium text-foreground">
          &ldquo;Launch my portfolio before Friday evening&rdquo;
        </p>
      </div>

      <div className="space-y-2.5 p-5">
        {sampleSteps.map((step, idx) => {
          const active = idx < visibleCount || visibleCount === 0;
          const isHigh = step.priority === "HIGH";
          return (
            <div
              key={step.title}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all duration-300 ${
                active
                  ? "border-line bg-surface-elevated opacity-100"
                  : "border-transparent bg-surface opacity-35"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${
                      isHigh
                        ? "bg-accent/15 text-accent-text"
                        : "bg-foreground/[0.06] text-muted"
                    }`}
                  >
                    {step.priority}
                  </span>
                  <span className="truncate font-mono text-[11px] text-muted">{step.when}</span>
                </div>
                <p className="mt-1 truncate text-sm font-medium text-foreground">{step.title}</p>
              </div>
              <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                {step.duration}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
