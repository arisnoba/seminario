"use client";

import { useRef } from "react";
import type { PublicMedia } from "@/lib/public-project";
import { useAutoplay } from "./use-autoplay";
import styles from "./project-video.module.css";

type Video = Extract<PublicMedia, { kind: "video" }>;

/** Shown whole, at its own shape. Plays silently on screen; the controls turn the sound on. */
export function ProjectVideo({ video }: { video: Video }) {
  const element = useRef<HTMLVideoElement>(null);
  useAutoplay(element);

  return (
    <video
      ref={element}
      className={styles.video}
      style={video.width && video.height ? { aspectRatio: `${video.width} / ${video.height}` } : undefined}
      src={video.src}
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
