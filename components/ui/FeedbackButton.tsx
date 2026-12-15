"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { playSubmit, playSuccess } from "@/lib/sound";

export function FeedbackButton({
  variant = "button",
}: {
  variant?: "button" | "link";
}) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mailtoUrl, setMailtoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function openModal() {
    setSent(false);
    setError(null);
    setMailtoUrl(null);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5 || loading) return;
    playSubmit();
    setLoading(true);
    setError(null);
    setMailtoUrl(null);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (typeof data.mailtoUrl === "string" && data.mailtoUrl.startsWith("mailto:")) {
          setMailtoUrl(data.mailtoUrl);
        }
        setError(data.error ?? "Couldn't send feedback right now.");
        return;
      }

      playSuccess();
      setSent(true);
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const triggerCls =
    variant === "link"
      ? "link-underline text-xs font-medium text-muted transition-colors hover:text-foreground sm:text-sm"
      : "inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-xs font-medium text-muted transition-colors hover:bg-surface-elevated hover:text-foreground";

  return (
    <>
      <button type="button" onClick={openModal} className={triggerCls}>
        {variant === "button" && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path
              d="M4 6h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1zm0 1l8 5.5L20 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        <span className={variant === "button" ? "hidden sm:inline" : ""}>Feedback</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              />

              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="feedback-title"
                className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-line px-6 py-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-text">
                      Direct Mail
                    </p>
                    <h2 id="feedback-title" className="mt-0.5 font-display text-lg font-semibold text-foreground">
                      Send feedback
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close feedback"
                    className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>

                {sent ? (
                  <div className="p-6 text-center">
                    <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full border border-accent/40 bg-accent/15 text-accent-text">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5">
                        <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      Thanks for your note
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      Your feedback has been emailed directly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="mt-5 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4 p-6">
                    <div>
                      <label
                        htmlFor="fb-email"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                      >
                        Your email <span className="lowercase opacity-75">(optional)</span>
                      </label>
                      <input
                        id="fb-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={120}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-line-strong bg-surface-elevated/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/30"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fb-message"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                      >
                        Message
                      </label>
                      <textarea
                        id="fb-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                        required
                        minLength={5}
                        maxLength={2000}
                        placeholder="Share a bug, suggestion, or quick thought…"
                        className="w-full resize-none rounded-xl border border-line-strong bg-surface-elevated/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/30"
                      />
                    </div>

                    {error && (
                      <div className="rounded-xl border border-accent/40 bg-accent/12 px-4 py-3 text-xs leading-relaxed text-foreground">
                        <p>{error}</p>
                        {mailtoUrl && (
                          <a
                            href={mailtoUrl}
                            onClick={() => setOpen(false)}
                            className="mt-2 inline-flex items-center gap-1.5 font-semibold text-accent-text underline underline-offset-4"
                          >
                            Open in your email app →
                          </a>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="rounded-xl border border-line-strong px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={message.trim().length < 5 || loading}
                        data-sound="custom"
                        className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {loading ? "Sending…" : "Send feedback"}
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            </div>
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
