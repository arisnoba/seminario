"use client";

import { useRef, useState } from "react";
import { useAutoplay } from "./use-autoplay";
import styles from "./cover-video.module.css";

/** Silent moving cover laid over its still, which stays for loading, transitions, and reduced motion. */
export function CoverVideo({ src, position }: { src: string; position?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  useAutoplay(video);

  return (
    <video
      ref={video}
      className={styles.video}
      style={{ objectPosition: position }}
      src={src}
      crossOrigin="anonymous"
      data-started={started || undefined}
      onPlaying={() => setStarted(true)}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}
