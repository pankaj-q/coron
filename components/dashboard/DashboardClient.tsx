"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { FeedbackButton } from "@/components/ui/FeedbackButton";
import { CreatePlan } from "@/components/dashboard/CreatePlan";
import { ProgressOverview } from "@/components/dashboard/ProgressOverview";
import { PlanCard } from "@/components/dashboard/PlanCard";
import type { PlanDto } from "@/lib/types";

function timeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function todayLabel() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function DashboardClient({
  userName,
  userImage,
  plans,
}: {
  userName: string;
  userImage?: string | null;
  plans: PlanDto[];
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const totalSteps = plans.reduce((n, p) => n + p.steps.length, 0);
  const doneSteps = plans.reduce((n, p) => n + p.steps.filter((s) => s.done).length, 0);
  const completedPlans = plans.filter(
    (p) => p.steps.length > 0 && p.steps.every((s) => s.done),
  ).length;
  const firstName = userName.trim().split(" ")[0] || "there";

  const stats = [
    { label: "Total plans", value: plans.length },
    { label: "Steps completed", value: `${doneSteps}/${totalSteps}` },
    { label: "Plans finished", value: completedPlans },
  ];

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="relative z-10 min-h-screen pb-24">
      <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-xl transition-colors">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0" title="Go to home page">
            <Logo />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <FeedbackButton />
            <ThemeToggle compact />

            <Link
              href="/dashboard/profile"
              className="group flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors hover:bg-surface-elevated"
              title="Edit profile"
            >
              <div className="relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-line-strong bg-surface-elevated text-xs font-semibold text-accent-text">
                {userImage ? (
                  <Image
                    src={userImage}
                    alt={userName}
                    width={32}
                    height={32}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  userName.charAt(0).toUpperCase()
                )}
              </div>
              <span className="hidden text-sm font-medium text-foreground sm:inline">
                {userName}
              </span>
            </Link>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              data-sound="delete"
              className="flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:bg-surface-elevated hover:text-foreground disabled:opacity-60 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path
                  d="M15 12H3m0 0l4-4m-4 4l4 4m9-11h4a1 1 0 011 1v12a1 1 0 01-1 1h-4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{loggingOut ? "Signing out…" : "Sign out"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-text">
              {mounted ? todayLabel() : "Today"}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              {mounted ? `${timeOfDay()}, ${firstName}.` : `Welcome, ${firstName}.`}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Describe an objective and turn it into an{" "}
              <span className="word-highlight">ordered execution plan</span>.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 font-mono text-xs tabular-nums text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {plans.length > 0 ? `${doneSteps}/${totalSteps} steps done` : "Ready for first plan"}
          </div>
        </motion.div>

        <div className="mb-8 grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <CreatePlan />
          </div>
          <div>
            <ProgressOverview
              doneSteps={doneSteps}
              totalSteps={totalSteps}
              completedPlans={completedPlans}
              totalPlans={plans.length}
            />
          </div>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-line bg-surface px-5 py-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                {s.label}
              </p>
              <p className="mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                {s.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex items-center gap-3">
          <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-foreground">
            Your plans
          </h2>
          <span className="rounded-full border border-line-strong bg-surface px-2.5 py-0.5 font-mono text-xs tabular-nums text-muted">
            {plans.length}
          </span>
          <span className="h-px flex-1 bg-line" />
        </div>

        {plans.length === 0 ? (
          <div className="grid place-items-center rounded-2xl border border-dashed border-line-strong bg-surface/70 px-6 py-16 text-center">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl border border-accent/35 bg-accent/12 text-accent-text">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="font-display text-lg font-semibold text-foreground">No plans yet</h3>
            <p className="mt-1.5 max-w-sm text-sm text-muted">
              Enter your first goal above to generate a structured timeline with priorities and time blocks.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan, i) => (
              <PlanCard key={plan.id} plan={plan} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
