const steps = [
  {
    num: "01",
    label: "Input",
    title: "State the objective",
    body: "Write what you want to finish in a single sentence with an optional deadline. No rigid templates.",
  },
  {
    num: "02",
    label: "Structure",
    title: "Receive a prioritized order",
    body: "Coron sequences every dependency, assigns high/medium/low priority, and schedules realistic windows.",
  },
  {
    num: "03",
    label: "Execute",
    title: "Follow one next action",
    body: "Work down the timeline step by step, track live completion, and finish without decision fatigue.",
  },
];

export function ValueRow() {
  return (
    <section id="workflow" className="border-t border-[#f4f3ee]/[0.08] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#d4a853]">
              Workflow
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-[-0.025em] text-[#f4f3ee] sm:text-3xl">
              Three steps from vague to <span className="word-highlight">done</span>.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#9b9992]">
            Designed to eliminate blank-page paralysis and keep your focus on execution.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.num}
              className="rounded-2xl border border-[#f4f3ee]/[0.08] bg-[#111115] p-7 transition-colors hover:border-[#f4f3ee]/16"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-[0.14em] text-[#d4a853]">{item.num}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b9992]">
                  {item.label}
                </span>
              </div>
              <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.02em] text-[#f4f3ee]">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#9b9992]">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
