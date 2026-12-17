"use client";
import { useState } from "react";

/** How long the splash covers the page (see #splash in styles/motion.css). */
export const SPLASH_SECONDS = 2.4;

/**
 * Extra delay for on-load animations while the splash screen is showing, so the hero
 * and nav intros play after it lifts instead of underneath it. 0 when there is no splash.
 */
export function useIntroDelay() {
  const [delay] = useState(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("splash") ? SPLASH_SECONDS : 0
  );
  return delay;
}
