"use client";

import { useEffect } from "react";
import { playDelete, playSubmit, playTap, warmAudio } from "@/lib/sound";

export function HapticSoundProvider() {
  useEffect(() => {
    function handlePointerDown() {
      warmAudio();
    }

    function handlePointerClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest("a, button, [role='button']");
      if (!interactive) return;
      if ((interactive as HTMLButtonElement).disabled) return;

      const mode = interactive.getAttribute("data-sound");
      if (mode === "custom" || mode === "none") return;
      if (mode === "action") {
        playSubmit();
        return;
      }
      if (mode === "delete") {
        playDelete();
        return;
      }
      playTap();
    }

    document.addEventListener("pointerdown", handlePointerDown, { capture: true, passive: true });
    document.addEventListener("click", handlePointerClick, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, { capture: true });
      document.removeEventListener("click", handlePointerClick, { capture: true });
    };
  }, []);

  return null;
}
