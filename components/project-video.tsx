"use client";

import { useRef, type CSSProperties } from "react";
import type { PublicMedia } from "@/lib/public-project";
import { useAutoplay } from "./use-autoplay";
import styles from "./project-video.module.css";

type Video = Extract<PublicMedia, { kind: "video" }>;

/** Shown whole, at its own shape. Plays silently on screen; the controls turn the sound on. */
export function ProjectVideo({ video, cover }: { video: Video; cover?: string }) {
  const element = useRef<HTMLVideoElement>(null);
  useAutoplay(element);

  return (
    <video
      ref={element}
      className={styles.video}
      style={video.width && video.height ? { "--ratio": video.width / video.height } as CSSProperties : undefined}
      data-project-cover={cover}
      data-focus={video.position}
      // The page transition swaps in the frame that was showing on the home page.
      suppressHydrationWarning
      src={video.src}
      crossOrigin="anonymous"
      poster={video.poster ?? undefined}
      aria-label={video.alt}
      controls
      muted
      loop
      playsInline
      preload="none"
    />
  );
}
