export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <div
      className={`relative grid shrink-0 place-items-center rounded-lg border border-[#f4f3ee]/15 bg-[#141418] ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[54%] w-[54%]">
        <circle cx="12" cy="12" r="8.5" stroke="#d4a853" strokeWidth="1.5" opacity="0.55" />
        <path
          d="M8.75 12.25l2.25 2.25 4.25-4.75"
          stroke="#f4f3ee"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-lg font-semibold tracking-[-0.02em] text-[#f4f3ee]">
        Coron
      </span>
    </div>
  );
}
