const cards = [
  {
    num: "01",
    title: "Natural input",
    headline: "One sentence to structured steps",
    body: "Describe your goal the way you think about it. Coron breaks it into concrete, ordered milestones.",
    visual: (
      <div className="flex items-center justify-between gap-3 font-mono text-[11px]">
        <div className="flex-1 truncate rounded-lg border border-[#f4f3ee]/10 bg-[#0a0a0c] px-3 py-2.5 text-[#9b9992]">
          Prep data interview
        </div>
        <span className="text-[#d4a853]">→</span>
        <div className="rounded-lg border border-[#d4a853]/30 bg-[#d4a853]/10 px-3 py-2.5 text-[#d4a853]">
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
          { label: "HIGH", w: "w-full", tone: "bg-[#d4a853]" },
          { label: "MED", w: "w-2/3", tone: "bg-[#f4f3ee]/60" },
          { label: "LOW", w: "w-1/3", tone: "bg-[#f4f3ee]/20" },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <span className="w-10 font-mono text-[10px] tracking-wider text-[#9b9992]">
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
              filled ? "bg-[#d4a853]/80" : "border border-[#f4f3ee]/10 bg-[#0a0a0c]"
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
            <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(244,243,238,0.1)" strokeWidth="5" />
            <circle
              cx="30"
              cy="30"
              r="24"
              fill="none"
              stroke="#d4a853"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="150.8"
              strokeDashoffset="50"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-mono text-[11px] font-bold text-[#f4f3ee]">
            67%
          </span>
        </div>
        <div className="min-w-0 flex-1 space-y-1.5 font-mono text-[11px]">
          <p className="truncate text-[#9b9992] line-through">Define positioning</p>
          <p className="truncate text-[#f4f3ee]">Draft case studies</p>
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
            <span className="flex-1 truncate font-mono text-[11px] text-[#9b9992]">{item.label}</span>
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-[#f4f3ee]/10">
              <span className={`block h-full ${item.pct} rounded-full bg-[#d4a853]`} />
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
      <div className="flex items-center justify-between rounded-lg border border-[#d4a853]/25 bg-[#d4a853]/10 px-3.5 py-2.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#d4a853]">
          All steps complete
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="#d4a853" strokeWidth="2.2" className="h-4 w-4">
          <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
  },
];

export function Features() {
  return (
    <section id="features" className="border-t border-[#f4f3ee]/[0.08] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#d4a853]">
            Capabilities
          </p>
          <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-[-0.025em] text-[#f4f3ee] sm:text-3xl">
            Quiet precision from <span className="word-highlight">start to finish</span>.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.num}
              className="flex flex-col justify-between rounded-2xl border border-[#f4f3ee]/[0.08] bg-[#111115] p-6 transition-colors hover:border-[#f4f3ee]/16"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b9992]">
                  <span className="text-[#d4a853]">{card.num}</span>
                  <span>{card.title}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.015em] text-[#f4f3ee]">
                  {card.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9b9992]">{card.body}</p>
              </div>
              <div className="mt-6 rounded-xl border border-[#f4f3ee]/[0.06] bg-[#0a0a0c]/70 p-4">
                {card.visual}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
