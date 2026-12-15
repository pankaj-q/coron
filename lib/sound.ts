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

export function playTap() {
  vibrate(10);
  playTone({
    freqStart: 780,
    freqEnd: 320,
    durationSec: 0.04,
    gainPeak: 0.28,
    type: "triangle",
  });
}

export function playSubmit() {
  vibrate(14);
  playTone({
    freqStart: 560,
    freqEnd: 820,
    durationSec: 0.045,
    gainPeak: 0.3,
    type: "sine",
  });
  playTone({
    freqStart: 840,
    freqEnd: 1080,
    durationSec: 0.055,
    gainPeak: 0.26,
    type: "sine",
    delaySec: 0.042,
  });
}

export function playCheck(done: boolean) {
  vibrate(done ? 16 : 10);
  if (done) {
    playTone({
      freqStart: 620,
      freqEnd: 920,
      durationSec: 0.055,
      gainPeak: 0.3,
      type: "sine",
    });
    playTone({
      freqStart: 940,
      freqEnd: 1240,
      durationSec: 0.075,
      gainPeak: 0.28,
      type: "sine",
      delaySec: 0.048,
    });
  } else {
    playTone({
      freqStart: 560,
      freqEnd: 280,
      durationSec: 0.045,
      gainPeak: 0.26,
      type: "triangle",
    });
  }
}

export function playSuccess() {
  vibrate(20);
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
    freqStart: 320,
    freqEnd: 130,
    durationSec: 0.065,
    gainPeak: 0.34,
    type: "triangle",
  });
}
