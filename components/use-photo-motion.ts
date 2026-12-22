"use client";

import { useEffect, type RefObject } from "react";
import { attachReveal } from "@/lib/photo-reveal";
import { attachRipple } from "@/lib/photo-ripple";
import { attachStretch } from "@/lib/photo-stretch";

/**
 * Scroll stretch, hover ripple and reveal for a wall of photos. Off for reduced motion.
 * `strength` scales the stretch and the ripple; 1 is the home page.
 */
export function usePhotoMotion(wall: RefObject<HTMLElement | null>, strength = 1) {
  useEffect(() => {
    const element = wall.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const detach = [attachStretch(element, strength), attachRipple(element, strength), attachReveal(element)];
    return () => detach.forEach((stop) => stop());
  }, [wall, strength]);
}
