"use client";

import { useEffect, type RefObject } from "react";

const VISIBLE_SHARE = 0.25;
/** A video starts once the page moves less than this between two checks. */
const CALM = { checkMs: 100, px: 80 } as const;

/**
 * Plays a video without sound while it is on screen. One that is only scrolled past at speed
 * never starts, since loading and decoding it would make the scroll stutter. It leaves a video alone once the visitor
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
    let waiting = 0;

    function playOnceCalm() {
      const from = window.scrollY;
      waiting = window.setTimeout(() => {
        if (Math.abs(window.scrollY - from) > CALM.px) playOnceCalm();
        // Refused in battery saving modes, which leaves the poster.
        else if (!document.hidden && !pausedByVisitor) video!.play().catch(() => undefined);
      }, CALM.checkMs);
    }

    function sync() {
      window.clearTimeout(waiting);
      if (onScreen) playOnceCalm();
      else video!.pause();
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
      window.clearTimeout(waiting);
      view.disconnect();
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [ref]);
}
