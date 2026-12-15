"use client";

import { useEffect } from "react";
import { playTap } from "@/lib/sound";

export function HapticSoundProvider() {
  useEffect(() => {
    function handlePointerClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest("a, button, [role='button']");
      if (!interactive) return;
      if ((interactive as HTMLButtonElement).disabled) return;
      if (interactive.getAttribute("data-sound") === "custom") return;
      playTap();
    }

    document.addEventListener("click", handlePointerClick, { capture: true });
    return () => document.removeEventListener("click", handlePointerClick, { capture: true });
  }, []);

  return null;
}
