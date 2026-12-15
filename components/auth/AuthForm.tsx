"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { LogoMark } from "@/components/ui/Logo";
import { playSubmit, playSuccess } from "@/lib/sound";

type Mode = "login" | "signup";

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/dashboard";
  }
  try {
    const parsed = new URL(raw, window.location.origin);
    if (parsed.origin !== window.location.origin) return "/dashboard";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/dashboard";
  }
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isLogin = mode === "login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    playSubmit();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/auth/${isLogin ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isLogin ? { email, password } : { name, email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      const safeNext = isLogin ? sanitizeNextPath(searchParams.get("next")) : "/dashboard";
      playSuccess();
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[420px]"
      >
        <div className="rounded-2xl border border-[#f4f3ee]/10 bg-[#111115] p-7 shadow-2xl shadow-black/60 sm:p-9">
          <div className="mb-8 flex flex-col items-center text-center">
            <Link href="/" className="mb-5">
              <LogoMark className="h-11 w-11" />
            </Link>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#f4f3ee] sm:text-3xl">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-2 text-sm text-[#9b9992]">
              {isLogin
                ? "Sign in to pick up where you left off."
                : "Turn your next goal into a clear execution plan."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <Field label="Name" htmlFor="name">
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  placeholder="Alex Sharma"
                  className={inputCls}
                />
              </Field>
            )}

            <Field label="Email" htmlFor="email">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={120}
                autoComplete="email"
                placeholder="you@example.com"
                className={inputCls}
              />
            </Field>

            <Field label="Password" htmlFor="password">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={isLogin ? 1 : 8}
                maxLength={72}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder={isLogin ? "Your password" : "At least 8 characters"}
                className={inputCls}
              />
            </Field>

            {error && (
              <p className="rounded-xl border border-[#d4a853]/35 bg-[#d4a853]/10 px-4 py-3 text-sm text-[#f4f3ee]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              data-sound="custom"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4a853] px-5 py-3 text-sm font-semibold text-[#0a0a0c] transition-colors hover:bg-[#e2ba6b] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              )}
              {loading ? "Please wait…" : isLogin ? "Log in" : "Create account"}
            </button>
          </form>

          <p className="mt-6 border-t border-[#f4f3ee]/[0.08] pt-5 text-center text-sm text-[#9b9992]">
            {isLogin ? "New to Coron?" : "Already have an account?"}{" "}
            <Link
              href={isLogin ? "/signup" : "/login"}
              className="font-medium text-[#d4a853] transition-colors hover:text-[#e2ba6b]"
            >
              {isLogin ? "Create an account" : "Log in"}
            </Link>
          </p>
        </div>

        <Link
          href="/"
          className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-[#9b9992] transition-colors hover:text-[#f4f3ee]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
            <path d="M19 12H5m0 0l6-6m-6 6l6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to home
        </Link>
      </motion.div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-[#f4f3ee]/10 bg-[#0a0a0c] px-3.5 py-2.5 text-sm text-[#f4f3ee] placeholder:text-[#9b9992]/50 outline-none transition focus:border-[#d4a853] focus:ring-1 focus:ring-[#d4a853]/30";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9b9992]">
        {label}
      </label>
      {children}
    </div>
  );
}
