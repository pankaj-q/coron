"use client";

import confetti from "canvas-confetti";

const COLORS = ["#d4a853", "#e2ba6b", "#f4f3ee", "#9b9992"];

export function fireConfetti() {
  confetti({
    particleCount: 48,
    spread: 65,
    origin: { x: 0.5, y: 0.65 },
    colors: COLORS,
    disableForReducedMotion: true,
  });
}

export function fireBigConfetti() {
  const end = Date.now() + 900;
  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: COLORS,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: COLORS,
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}
