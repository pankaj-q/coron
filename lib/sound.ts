"use client";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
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

    const now = ctx.currentTime + (opts.delaySec ?? 0);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = opts.type ?? "triangle";
    osc.frequency.setValueAtTime(opts.freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, opts.freqEnd),
      now + opts.durationSec,
    );

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(opts.gainPeak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + opts.durationSec + 0.01);
  } catch {
    // Ignore audio context restrictions
  }
}

export function playTap() {
  vibrate(6);
  playTone({
    freqStart: 520,
    freqEnd: 240,
    durationSec: 0.018,
    gainPeak: 0.028,
    type: "triangle",
  });
}

export function playSubmit() {
  vibrate(10);
  playTone({
    freqStart: 420,
    freqEnd: 620,
    durationSec: 0.024,
    gainPeak: 0.032,
    type: "sine",
  });
  playTone({
    freqStart: 640,
    freqEnd: 820,
    durationSec: 0.028,
    gainPeak: 0.026,
    type: "sine",
    delaySec: 0.028,
  });
}

export function playCheck(done: boolean) {
  vibrate(done ? 12 : 6);
  if (done) {
    playTone({
      freqStart: 540,
      freqEnd: 780,
      durationSec: 0.03,
      gainPeak: 0.032,
      type: "sine",
    });
    playTone({
      freqStart: 800,
      freqEnd: 1040,
      durationSec: 0.045,
      gainPeak: 0.028,
      type: "sine",
      delaySec: 0.032,
    });
  } else {
    playTone({
      freqStart: 460,
      freqEnd: 260,
      durationSec: 0.024,
      gainPeak: 0.025,
      type: "triangle",
    });
  }
}

export function playSuccess() {
  vibrate(16);
  playTone({
    freqStart: 587,
    freqEnd: 587,
    durationSec: 0.06,
    gainPeak: 0.03,
    type: "sine",
  });
  playTone({
    freqStart: 880,
    freqEnd: 880,
    durationSec: 0.09,
    gainPeak: 0.028,
    type: "sine",
    delaySec: 0.055,
  });
}

export function playDelete() {
  vibrate(12);
  playTone({
    freqStart: 240,
    freqEnd: 110,
    durationSec: 0.035,
    gainPeak: 0.035,
    type: "triangle",
  });
}
