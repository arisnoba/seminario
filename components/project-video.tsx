import type { PublicMedia } from "@/lib/public-project";
import styles from "./project-video.module.css";

type Video = Extract<PublicMedia, { kind: "video" }>;

/** Shown whole, at its own shape. Nothing but the poster loads until it is played. */
export function ProjectVideo({ video }: { video: Video }) {
  return (
    <video
      className={styles.video}
      style={video.width && video.height ? { aspectRatio: `${video.width} / ${video.height}` } : undefined}
      src={video.src}
      poster={video.poster ?? undefined}
      aria-label={video.alt}
      controls
      playsInline
      preload="none"
    />
  );
}
