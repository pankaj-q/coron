"use client";

let audioCtx: AudioContext | null = null;
let tapCycleIndex = 0;

// Three subtle harmonic pitches cycled across consecutive UI taps
const CONSECUTIVE_TAP_FREQS: ReadonlyArray<[number, number]> = [
  [720, 300],
  [840, 350],
  [960, 400],
];

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

export function warmAudio() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

function vibrate(ms: number) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported environments
  }
}

function scheduleTone(
  ctx: AudioContext,
  opts: {
    freqStart: number;
    freqEnd: number;
    durationSec: number;
    gainPeak: number;
    type?: OscillatorType;
    delaySec?: number;
  },
) {
  const now = ctx.currentTime + (opts.delaySec ?? 0);
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = opts.type ?? "triangle";
  osc.frequency.setValueAtTime(opts.freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(60, opts.freqEnd),
    now + opts.durationSec,
  );

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(3800, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(opts.gainPeak, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.durationSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + opts.durationSec + 0.015);
}

function playTone(opts: {
  freqStart: number;
  freqEnd: number;
  durationSec: number;
  gainPeak: number;
  type?: OscillatorType;
  delaySec?: number;
}) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => scheduleTone(ctx, opts))
        .catch(() => {});
      return;
    }

    scheduleTone(ctx, opts);
  } catch {
    // Ignore audio context restrictions
  }
}

/**
 * Sound 1: Minimal UI & navigation tap (cycles across 3 pitches on consecutive clicks).
 */
export function playTap() {
  vibrate(8);
  const [freqStart, freqEnd] = CONSECUTIVE_TAP_FREQS[tapCycleIndex % CONSECUTIVE_TAP_FREQS.length];
  tapCycleIndex += 1;
  playTone({
    freqStart,
    freqEnd,
    durationSec: 0.038,
    gainPeak: 0.26,
    type: "triangle",
  });
}

/**
 * Sound 2: Crisp confirm pulse for sends, form submissions, and step toggles.
 */
export function playSubmit() {
  vibrate(14);
  playTone({
    freqStart: 540,
    freqEnd: 780,
    durationSec: 0.042,
    gainPeak: 0.28,
    type: "sine",
  });
  playTone({
    freqStart: 820,
    freqEnd: 1060,
    durationSec: 0.052,
    gainPeak: 0.25,
    type: "sine",
    delaySec: 0.04,
  });
}

export function playCheck(done: boolean) {
  vibrate(done ? 14 : 8);
  if (done) {
    playSubmit();
  } else {
    playTone({
      freqStart: 520,
      freqEnd: 280,
      durationSec: 0.042,
      gainPeak: 0.25,
      type: "triangle",
    });
  }
}

/**
 * Sound 3: Warm two-note chime for completed milestones, saved state, and delete actions.
 */
export function playSuccess() {
  vibrate(18);
  playTone({
    freqStart: 659,
    freqEnd: 659,
    durationSec: 0.085,
    gainPeak: 0.28,
    type: "sine",
  });
  playTone({
    freqStart: 988,
    freqEnd: 988,
    durationSec: 0.13,
    gainPeak: 0.26,
    type: "sine",
    delaySec: 0.07,
  });
}

export function playDelete() {
  vibrate(16);
  playTone({
    freqStart: 310,
    freqEnd: 130,
    durationSec: 0.065,
    gainPeak: 0.32,
    type: "triangle",
  });
}
