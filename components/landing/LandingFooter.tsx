import Link from "next/link";
import { FeedbackButton } from "@/components/ui/FeedbackButton";

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-background/75">
      <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-text">
          Ready when you are
        </p>
        <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
          Turn your next goal into a{" "}
          <span className="font-[family-name:var(--font-editorial)] font-normal italic text-accent-text">
            clear plan.
          </span>
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
          Less deciding what comes next. More{" "}
          <span className="word-highlight">shipping what matters</span>.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            href="/signup"
            data-sound="action"
            className="inline-flex items-center gap-2.5 rounded-xl bg-accent px-7 py-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Start planning free
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M5 12h14m0 0l-6-6m6 6l-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
          <span className="font-mono tracking-wider">CORON</span>
          <span>Structured AI Planning · Next.js &amp; Multi-Provider AI</span>
          <div className="flex items-center gap-4">
            <FeedbackButton variant="link" />
            <span className="font-mono">2026</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
