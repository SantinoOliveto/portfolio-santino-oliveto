"use client";

import { useSyncExternalStore } from "react";
import { REDUCED_MOTION } from "@/lib/gsap";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

// En el server devuelve true: sin movimiento hasta saber la preferencia real.
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
}
