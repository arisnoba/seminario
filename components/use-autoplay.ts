"use client";

import { useEffect, type RefObject } from "react";

const VISIBLE_SHARE = 0.25;

/**
 * Plays a video without sound while it is on screen. It leaves a video alone once the visitor
 * has paused it, and never starts one for people who prefer reduced motion.
 */
export function useAutoplay(ref: RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only here, so a visitor who turns the sound on keeps it. Browsers block autoplay with sound.
    video.muted = true;
    let onScreen = false;
    let pausedByVisitor = false;

    function sync() {
      if (!onScreen) video!.pause();
      // Refused in battery saving modes, which leaves the poster.
      else if (!document.hidden && !pausedByVisitor) video!.play().catch(() => undefined);
    }
    const onPause = () => { if (onScreen && !document.hidden) pausedByVisitor = true; };
    const onPlay = () => { pausedByVisitor = false; };

    const view = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    }, { threshold: VISIBLE_SHARE });
    // A frame waiting to be revealed has no visible area, so its parent stands in.
    view.observe(video.closest("[data-photo]")?.parentElement ?? video);
    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    document.addEventListener("visibilitychange", sync);
    return () => {
      view.disconnect();
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [ref]);
}
