"use client";

import { useEffect, type RefObject } from "react";
import { attachReveal } from "@/lib/photo-reveal";
import { attachRipple } from "@/lib/photo-ripple";
import { attachStretch } from "@/lib/photo-stretch";

/**
 * Scroll stretch, hover ripple and reveal for a wall of photos. Off for reduced motion.
 * `strength` scales the stretch and the ripple; 1 is the home page.
 * `openingMs` holds back the first photos when the page opens.
 */
export function usePhotoMotion(wall: RefObject<HTMLElement | null>, { strength = 1, openingMs = 0 } = {}) {
  useEffect(() => {
    const element = wall.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const detach = [attachStretch(element, strength), attachRipple(element, strength), attachReveal(element, openingMs)];
    return () => detach.forEach((stop) => stop());
  }, [wall, strength, openingMs]);
}
