import Link from "next/link";
import { TerminalDemo } from "@/components/landing/TerminalDemo";

export function Hero() {
  return (
    <section className="relative pb-20 pt-16 sm:pb-28 sm:pt-24 lg:pt-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f4f3ee]/10 bg-[#111115] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#d4a853]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d4a853]" />
            Goal to Execution
          </span>

          <h1 className="mt-7 font-display text-[clamp(2.5rem,5.5vw,4.4rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-[#f4f3ee]">
            Type a goal.
            <br />
            <span className="font-[family-name:var(--font-editorial)] font-normal italic text-[#d4a853]">
              Get the plan.
            </span>
            <br />
            Start doing.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-[#9b9992] sm:text-lg">
            Describe what you need to accomplish in plain language. Coron turns ambiguity into{" "}
            <span className="word-highlight">prioritized steps</span>,{" "}
            <span className="word-highlight">realistic time blocks</span>, and one clear next
            action.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/signup"
              data-sound="action"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#d4a853] px-6 py-3.5 text-sm font-semibold text-[#0a0a0c] transition-colors hover:bg-[#e2ba6b]"
            >
              Create your first plan
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M5 12h14m0 0l-6-6m6 6l-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#f4f3ee]/12 bg-[#111115] px-6 py-3.5 text-sm font-medium text-[#f4f3ee] transition-colors hover:border-[#f4f3ee]/25 hover:bg-[#17171c]"
            >
              Explore features
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#f4f3ee]/[0.08] pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b9992]">
            <span>Structured in seconds</span>
            <span className="hidden text-[#f4f3ee]/20 sm:inline">/</span>
            <span>Private to your account</span>
            <span className="hidden text-[#f4f3ee]/20 sm:inline">/</span>
            <span>Zero clutter</span>
          </div>
        </div>

        <TerminalDemo />
      </div>
    </section>
  );
}
