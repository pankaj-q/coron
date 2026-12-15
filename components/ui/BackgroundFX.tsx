"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const GLYPHS = " .·:-=+*#%@";

function getThemeSnapshot(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribeTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

export function BackgroundFX() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "dark");
  const isLightRef = useRef(false);

  useEffect(() => {
    isLightRef.current = theme === "light";
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    const cellW = 14;
    const cellH = 20;

    let mouseX = 0.5;
    let mouseY = 0.35;
    let targetMouseX = 0.5;
    let targetMouseY = 0.35;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / cellW) + 1;
      rows = Math.ceil(height / cellH) + 1;
    }

    resize();

    function handleMouseMove(e: MouseEvent) {
      if (width === 0 || height === 0) return;
      targetMouseX = e.clientX / width;
      targetMouseY = e.clientY / height;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let frameId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    function drawFrame(now: number) {
      if (!ctx) return;
      if (!reducedMotion && now - lastDraw < 40) {
        frameId = requestAnimationFrame(drawFrame);
        return;
      }
      lastDraw = now;

      mouseX += (targetMouseX - mouseX) * 0.06;
      mouseY += (targetMouseY - mouseY) * 0.06;

      const t = reducedMotion ? 1.2 : (now - startTime) * 0.00045;
      const isLight = isLightRef.current;

      ctx.clearRect(0, 0, width, height);
      ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      const aspect = width > 0 && height > 0 ? width / height : 1.5;

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(rows - 1, 1);
        const y = r * cellH + cellH * 0.5;

        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(cols - 1, 1);
          const x = c * cellW + cellW * 0.5;

          const dx1 = (nx - (0.68 + Math.sin(t * 0.7) * 0.08)) * aspect;
          const dy1 = ny - (0.34 + Math.cos(t * 0.55) * 0.07);
          const d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

          const dx2 = (nx - (0.28 + Math.cos(t * 0.5) * 0.07)) * aspect;
          const dy2 = ny - (0.68 + Math.sin(t * 0.65) * 0.06);
          const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

          const dxm = (nx - mouseX) * aspect;
          const dym = ny - mouseY;
          const dm = Math.sqrt(dxm * dxm + dym * dym);

          const lobe1 = Math.exp(-d1 * d1 * 4.2);
          const lobe2 = Math.exp(-d2 * d2 * 5.0);
          const cursorLobe = Math.exp(-dm * dm * 9.0) * 0.45;
          const contour = 0.5 + 0.5 * Math.sin(d1 * 18 - t * 2.1 + Math.cos(d2 * 12 + t));

          const intensity = Math.min(
            1,
            Math.max(0, (lobe1 * 0.78 + lobe2 * 0.62 + cursorLobe) * (0.45 + 0.55 * contour)),
          );

          if (intensity < 0.09) continue;

          const glyphIdx = Math.min(
            GLYPHS.length - 1,
            Math.floor(intensity * (GLYPHS.length - 1)),
          );
          const glyph = GLYPHS[glyphIdx];
          if (glyph === " ") continue;

          if (intensity > 0.62) {
            const alpha = Math.min(isLight ? 0.28 : 0.24, 0.09 + (intensity - 0.62) * 0.4);
            ctx.fillStyle = isLight
              ? `rgba(148, 104, 24, ${alpha.toFixed(3)})`
              : `rgba(212, 168, 83, ${alpha.toFixed(3)})`;
          } else {
            const alpha = 0.03 + intensity * (isLight ? 0.16 : 0.14);
            ctx.fillStyle = isLight
              ? `rgba(17, 17, 21, ${alpha.toFixed(3)})`
              : `rgba(244, 243, 238, ${alpha.toFixed(3)})`;
          }

          ctx.fillText(glyph, x, y);
        }
      }

      if (!reducedMotion) {
        frameId = requestAnimationFrame(drawFrame);
      }
    }

    frameId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const isLight = theme === "light";

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background transition-colors duration-200"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 75% 45% at 50% -10%, rgba(212,168,83,0.09), transparent 70%)"
            : "radial-gradient(ellipse 75% 45% at 50% -10%, rgba(212,168,83,0.055), transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 60% 55% at 50% 50%, rgba(247,246,242,0.58) 0%, rgba(247,246,242,0.14) 70%, rgba(247,246,242,0.78) 100%)"
            : "radial-gradient(ellipse 60% 55% at 50% 50%, rgba(10,10,12,0.55) 0%, rgba(10,10,12,0.12) 70%, rgba(10,10,12,0.75) 100%)",
        }}
      />
    </div>
  );
}
