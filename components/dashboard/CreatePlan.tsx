"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { playSubmit, playSuccess } from "@/lib/sound";

const phases = [
  "Reading your goal…",
  "Sequencing priorities…",
  "Estimating time windows…",
  "Finalizing steps…",
];

export function CreatePlan() {
  const router = useRouter();
  const [task, setTask] = useState("");
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(
      () => setPhase((p) => (p >= phases.length - 1 ? p : p + 1)),
      1600,
    );
    return () => clearInterval(interval);
  }, [loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim() || loading || cooldown > 0) return;
    playSubmit();
    setError(null);
    setLoading(true);
    setPhase(0);

    try {
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: task.trim(), deadline: deadline.trim() || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429 && data.retryAfter) setCooldown(data.retryAfter);
        setError(data.error ?? "Couldn't build that plan right now. Try again in a minute.");
        return;
      }
      playSuccess();
      router.push(`/dashboard/plans/${data.plan.id}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative h-full">
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 grid place-items-center rounded-2xl border border-[#d4a853]/30 bg-[#0a0a0c]/92 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center px-6 text-center">
              <div className="mb-5 h-10 w-10 animate-spin rounded-full border-2 border-[#d4a853]/25 border-t-[#d4a853]" />
              <div className="h-6">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={phase}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="font-display text-base font-medium text-[#f4f3ee]"
                  >
                    {phases[phase]}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="mt-4 flex gap-1.5">
                {phases.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 w-6 rounded-full transition-colors ${
                      i <= phase ? "bg-[#d4a853]" : "bg-[#f4f3ee]/10"
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form
        onSubmit={handleSubmit}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#f4f3ee]/[0.08] bg-[#111115]"
      >
        <div className="flex items-center justify-between border-b border-[#f4f3ee]/[0.08] px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#f4f3ee]">Create a new plan</h2>
            <p className="mt-0.5 text-xs text-[#9b9992]">
              Specify your goal and optional deadline.
            </p>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d4a853]">
            AI Planner
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="task" className="text-xs font-medium uppercase tracking-wider text-[#9b9992]">
                Goal
              </label>
              {task && (
                <button
                  type="button"
                  onClick={() => setTask("")}
                  className="text-xs text-[#9b9992] transition-colors hover:text-[#f4f3ee]"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="task"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="e.g. Prepare for my data-science interview on Friday"
              className="w-full resize-none rounded-xl border border-[#f4f3ee]/10 bg-[#0a0a0c] px-4 py-3 text-sm text-[#f4f3ee] placeholder:text-[#9b9992]/50 outline-none transition focus:border-[#d4a853] focus:ring-1 focus:ring-[#d4a853]/30"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="deadline" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9b9992]">
                Timeframe <span className="lowercase text-[#9b9992]/70">(optional)</span>
              </label>
              <input
                id="deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                maxLength={200}
                placeholder="e.g. this Friday · today by 6pm"
                className="w-full rounded-xl border border-[#f4f3ee]/10 bg-[#0a0a0c] px-4 py-3 text-sm text-[#f4f3ee] placeholder:text-[#9b9992]/50 outline-none transition focus:border-[#d4a853] focus:ring-1 focus:ring-[#d4a853]/30"
              />
            </div>

            <button
              type="submit"
              disabled={!task.trim() || loading || cooldown > 0}
              data-sound="custom"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#d4a853] px-6 py-3 text-sm font-semibold text-[#0a0a0c] transition-colors hover:bg-[#e2ba6b] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {cooldown > 0 ? (
                <>Wait {cooldown}s</>
              ) : (
                <>
                  Build plan
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                    <path d="M5 12h14m0 0l-6-6m6 6l-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </button>
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 overflow-hidden rounded-xl border border-[#d4a853]/35 bg-[#d4a853]/10 px-4 py-3 text-sm text-[#f4f3ee]"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>
    </div>
  );
}
