"use client";

import { useEffect } from "react";

/** Smaller changes are the browser toolbar, not the on-screen keyboard. */
const MIN_KEYBOARD_HEIGHT = 150;

/** Marks <html> while the on-screen keyboard is open, so the bar can hide. */
export function useKeyboardOpenFlag() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const update = () => {
      const hiddenHeight =
        window.innerHeight - viewport.height * viewport.scale;
      document.documentElement.toggleAttribute(
        "data-keyboard-open",
        hiddenHeight > MIN_KEYBOARD_HEIGHT,
      );
    };

    viewport.addEventListener("resize", update);
    return () => {
      viewport.removeEventListener("resize", update);
      document.documentElement.removeAttribute("data-keyboard-open");
    };
  }, []);
}
