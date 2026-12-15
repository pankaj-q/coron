const cards = [
  {
    num: "01",
    title: "Natural input",
    headline: "One sentence to structured steps",
    body: "Describe your goal the way you think about it. Coron breaks it into concrete, ordered milestones.",
    visual: (
      <div className="flex items-center justify-between gap-3 font-mono text-[11px]">
        <div className="flex-1 truncate rounded-lg border border-line bg-surface px-3 py-2.5 text-muted">
          Prep data interview
        </div>
        <span className="text-accent-text">→</span>
        <div className="rounded-lg border border-accent/35 bg-accent/15 px-3 py-2.5 text-accent-text">
          6 steps · 14h
        </div>
      </div>
    ),
  },
  {
    num: "02",
    title: "Clear priority",
    headline: "Focus on what moves the needle",
    body: "Every step is ranked high, medium, or low so you always know what cannot slip.",
    visual: (
      <div className="space-y-2.5">
        {[
          { label: "HIGH", w: "w-full", tone: "bg-accent" },
          { label: "MED", w: "w-2/3", tone: "bg-foreground/55" },
          { label: "LOW", w: "w-1/3", tone: "bg-foreground/20" },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <span className="w-10 font-mono text-[10px] tracking-wider text-muted">
              {row.label}
            </span>
            <span className={`h-1.5 rounded-full ${row.w} ${row.tone}`} />
          </div>
        ))}
      </div>
    ),
  },
  {
    num: "03",
    title: "Time blocks",
    headline: "Realistic durations and timing",
    body: "Each action includes when to do it and an estimated minute budget aligned with your deadline.",
    visual: (
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1].map((filled, idx) => (
          <span
            key={idx}
            className={`h-4 rounded-sm ${
              filled ? "bg-accent/85" : "border border-line bg-surface"
            }`}
          />
        ))}
      </div>
    ),
  },
  {
    num: "04",
    title: "Live progress",
    headline: "Check off work as you go",
    body: "Watch your completion ring advance in real time while the next unfinished step stays highlighted.",
    visual: (
      <div className="flex items-center gap-4">
        <div className="relative h-14 w-14 shrink-0">
          <svg viewBox="0 0 60 60" className="h-14 w-14 -rotate-90">
            <circle cx="30" cy="30" r="24" fill="none" stroke="var(--line-strong)" strokeWidth="5" />
            <circle
              cx="30"
              cy="30"
              r="24"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="150.8"
              strokeDashoffset="50"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-mono text-[11px] font-bold text-foreground">
            67%
          </span>
        </div>
        <div className="min-w-0 flex-1 space-y-1.5 font-mono text-[11px]">
          <p className="truncate text-muted line-through">Define positioning</p>
          <p className="truncate text-foreground">Draft case studies</p>
        </div>
      </div>
    ),
  },
  {
    num: "05",
    title: "Persistence",
    headline: "Every plan saved to your workspace",
    body: "Return to any active goal across devices and pick up at the exact step where you paused.",
    visual: (
      <div className="space-y-2">
        {[
          { label: "Portfolio launch", pct: "w-3/4" },
          { label: "Interview prep", pct: "w-1/2" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <span className="flex-1 truncate font-mono text-[11px] text-muted">{item.label}</span>
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-foreground/10">
              <span className={`block h-full ${item.pct} rounded-full bg-accent`} />
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    num: "06",
    title: "Completion",
    headline: "Finish with zero loose ends",
    body: "Stay anchored to your primary focus note from the first step until every milestone is checked off.",
    visual: (
      <div className="flex items-center justify-between rounded-lg border border-accent/35 bg-accent/12 px-3.5 py-2.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-accent-text">
          All steps complete
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="var(--accent-text)" strokeWidth="2.2" className="h-4 w-4">
          <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
  },
];

export function Features() {
  return (
    <section id="features" className="border-t border-line py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-text">
            Capabilities
          </p>
          <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
            Quiet precision from <span className="word-highlight">start to finish</span>.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.num}
              className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line-strong"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  <span className="text-accent-text">{card.num}</span>
                  <span>{card.title}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.015em] text-foreground">
                  {card.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
              </div>
              <div className="mt-6 rounded-xl border border-line bg-surface-elevated/70 p-4">
                {card.visual}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
