"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ProgressRing } from "@/components/plan/ProgressRing";
import { StepCard } from "@/components/plan/StepCard";
import { fireConfetti, fireBigConfetti } from "@/components/plan/Confetti";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { playCheck, playDelete, playSuccess } from "@/lib/sound";
import type { PlanDto, PlanStepDto } from "@/lib/types";

export function PlanView({ plan: initial }: { plan: PlanDto }) {
  const router = useRouter();
  const [steps, setSteps] = useState<PlanStepDto[]>(initial.steps);
  const [pending, setPending] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const celebrated = useRef(false);

  const doneCount = steps.filter((s) => s.done).length;
  const percent = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;
  const currentIndex = steps.findIndex((s) => !s.done);
  const allDone = steps.length > 0 && currentIndex === -1;

  useEffect(() => {
    if (allDone && !celebrated.current) {
      celebrated.current = true;
      const t = setTimeout(() => {
        playSuccess();
        fireBigConfetti();
      }, 250);
      return () => clearTimeout(t);
    }
  }, [allDone]);

  async function toggle(step: PlanStepDto) {
    const nextDone = !step.done;
    playCheck(nextDone);
    setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, done: nextDone } : s)));
    setPending(step.id);
    setError(null);

    try {
      const res = await fetch(`/api/plans/${initial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepId: step.id, done: nextDone }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Update failed");
      }
      if (nextDone) fireConfetti();
    } catch (err) {
      setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, done: !nextDone } : s)));
      setError((err as Error).message || "Couldn't update the step. Please try again.");
    } finally {
      setPending(null);
    }
  }

  async function handleDeletePlan() {
    if (deleting) return;
    playDelete();
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/plans/${initial.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Couldn't delete this plan.");
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError((err as Error).message || "Couldn't delete this plan.");
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const created = new Date(initial.createdAt).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="relative z-10 mx-auto max-w-4xl px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted transition-colors hover:text-foreground"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
            <path d="M19 12H5m0 0l6-6m-6 6l6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          All plans
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
            >
              Delete plan
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDeletePlan}
                disabled={deleting}
                data-sound="custom"
                className="rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {deleting ? "Deleting…" : "Confirm delete"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
                className="rounded-lg border border-line-strong px-3 py-2 text-xs font-medium text-muted hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-line-strong bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
              <span>{created}</span>
              {initial.deadline && (
                <>
                  <span className="text-line-strong">·</span>
                  <span className="rounded border border-accent/30 bg-accent/12 px-2 py-0.5 text-accent-text">
                    {initial.deadline}
                  </span>
                </>
              )}
              <span className="text-line-strong">·</span>
              <span className="tabular-nums">{steps.length} steps</span>
              {initial.totalMinutes ? (
                <>
                  <span className="text-line-strong">·</span>
                  <span className="tabular-nums">~{Math.max(1, Math.round(initial.totalMinutes / 60))}h total</span>
                </>
              ) : null}
            </div>

            <h1 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-foreground sm:text-3xl">
              {initial.title}
            </h1>
            {initial.summary && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                {initial.summary}
              </p>
            )}
          </div>

          <div className="shrink-0 self-start sm:self-center">
            <ProgressRing percent={percent} />
          </div>
        </div>
      </div>

      {initial.focus && (
        <div className="mt-5 rounded-2xl border border-accent/35 bg-accent/10 p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-accent/40 bg-accent/15 text-accent-text">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-accent-text">
                Primary focus
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">{initial.focus}</p>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-5 overflow-hidden rounded-xl border border-accent/40 bg-accent/12 px-4 py-3 text-sm text-foreground"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="relative mt-10 pl-7 sm:pl-9">
        <div className="absolute bottom-2 left-2.5 top-2 w-px bg-line-strong sm:left-3" />
        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: steps.length ? Math.max(percent / 100, 0.03) : 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute bottom-2 left-2.5 top-2 w-px origin-top bg-accent sm:left-3"
        />

        <div className="space-y-4">
          {steps.map((step, i) => {
            const isCurrent = i === currentIndex;
            return (
              <div key={step.id} className="relative">
                <span
                  className={`absolute -left-[22px] top-6 z-10 h-2.5 w-2.5 rounded-full ring-4 ring-background sm:-left-[28px] ${
                    step.done
                      ? "bg-accent"
                      : isCurrent
                        ? "bg-foreground"
                        : "bg-muted/40"
                  }`}
                />
                <StepCard
                  step={step}
                  isCurrent={isCurrent}
                  pending={pending === step.id}
                  onToggle={toggle}
                />
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 rounded-2xl border border-accent/40 bg-surface p-8 text-center"
          >
            <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full border border-accent/40 bg-accent/15 text-accent-text">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Plan complete
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Every step is checked off. Return to your dashboard when you&apos;re ready for the next goal.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              Back to dashboard
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
