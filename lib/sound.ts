"use client";

let audioCtx: AudioContext | null = null;
let tapStep = 0;

// Clean pentatonic tactile frequencies cycled on consecutive taps (no pitch-drop bloops)
const CONSECUTIVE_KEY_NOTES: ReadonlyArray<number> = [523.25, 587.33, 659.25];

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

function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported environments
  }
}

type KeyTapOpts = {
  freq: number;
  durationSec: number;
  gainPeak: number;
  overtoneRatio?: number;
  overtoneGain?: number;
  delaySec?: number;
};

function scheduleKeyTap(ctx: AudioContext, opts: KeyTapOpts) {
  const start = ctx.currentTime + (opts.delaySec ?? 0);
  const attack = start + 0.0025;
  const end = start + opts.durationSec;

  // Fundamental tactile body (steady pitch, fast natural decay)
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(opts.freq, start);

  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(opts.gainPeak, attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(end + 0.005);

  // Subtle short wooden/glass overtone for physical "tok" clarity
  const overtonePeak = opts.overtoneGain ?? opts.gainPeak * 0.25;
  if (overtonePeak > 0) {
    const over = ctx.createOscillator();
    const overGain = ctx.createGain();
    const overEnd = start + Math.min(opts.durationSec * 0.55, 0.012);

    over.type = "triangle";
    over.frequency.setValueAtTime(opts.freq * (opts.overtoneRatio ?? 2.4), start);

    overGain.gain.setValueAtTime(0, start);
    overGain.gain.linearRampToValueAtTime(overtonePeak, attack);
    overGain.gain.exponentialRampToValueAtTime(0.0001, overEnd);

    over.connect(overGain);
    overGain.connect(ctx.destination);
    over.start(start);
    over.stop(overEnd + 0.004);
  }
}

function trigger(taps: KeyTapOpts[]) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const run = () => {
      for (const tap of taps) {
        scheduleKeyTap(ctx, tap);
      }
    };

    if (ctx.state === "suspended") {
      ctx.resume().then(run).catch(() => {});
      return;
    }

    run();
  } catch {
    // Ignore audio context restrictions
  }
}

/**
 * Sound 1: Minimal tactile key "tok" (cycles smoothly across 3 notes on consecutive taps).
 */
export function playTap() {
  vibrate(8);
  const freq = CONSECUTIVE_KEY_NOTES[tapStep % CONSECUTIVE_KEY_NOTES.length];
  tapStep += 1;
  trigger([
    {
      freq,
      durationSec: 0.022,
      gainPeak: 0.16,
      overtoneRatio: 2.4,
      overtoneGain: 0.045,
    },
  ]);
}

/**
 * Sound 2: Crisp double-tok confirmation for submits, sends, and primary actions.
 */
export function playSubmit() {
  vibrate([8, 22, 12]);
  trigger([
    {
      freq: 523.25,
      durationSec: 0.02,
      gainPeak: 0.14,
      overtoneGain: 0.04,
    },
    {
      freq: 783.99,
      durationSec: 0.028,
      gainPeak: 0.17,
      overtoneGain: 0.05,
      delaySec: 0.042,
    },
  ]);
}

export function playCheck(done: boolean) {
  vibrate(done ? [8, 22, 12] : 8);
  if (done) {
    playSubmit();
  } else {
    trigger([
      {
        freq: 392.0,
        durationSec: 0.02,
        gainPeak: 0.13,
        overtoneGain: 0.03,
      },
    ]);
  }
}

/**
 * Sound 3: Clean two-tap settle for completed plans & saved state.
 */
export function playSuccess() {
  vibrate([10, 24, 14]);
  trigger([
    {
      freq: 587.33,
      durationSec: 0.03,
      gainPeak: 0.15,
      overtoneGain: 0.035,
    },
    {
      freq: 880.0,
      durationSec: 0.045,
      gainPeak: 0.16,
      overtoneGain: 0.04,
      delaySec: 0.055,
    },
  ]);
}

/**
 * Soft muted wooden tap for sign-out, photo removal, and plan deletion.
 */
export function playDelete() {
  vibrate(12);
  trigger([
    {
      freq: 293.66,
      durationSec: 0.024,
      gainPeak: 0.16,
      overtoneRatio: 1.9,
      overtoneGain: 0.03,
    },
  ]);
}
