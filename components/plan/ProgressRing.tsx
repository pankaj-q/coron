"use client";

import { motion } from "framer-motion";

export function ProgressRing({ percent, size = 128 }: { percent: number; size?: number }) {
  const r = 50;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="-rotate-90" style={{ width: size, height: size }}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(244,243,238,0.08)" strokeWidth="8" />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#d4a853"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <span className="block font-display text-2xl font-semibold tabular-nums text-[#f4f3ee]">
            {percent}%
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b9992]">
            done
          </span>
        </div>
      </div>
    </div>
  );
}
