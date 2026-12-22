import type { CSSProperties } from "react";
import type { Photo } from "@/lib/public-project";
import styles from "./portrait.module.css";

export function Portrait({
  photo,
  cover,
  priority = false,
  natural = false,
}: {
  photo: Photo;
  cover?: string;
  priority?: boolean;
  /** Keeps the photo's own shape instead of cropping it to 4:5. */
  natural?: boolean;
}) {
  const { width, height } = photo;
  const style = {
    "--photo-position": photo.position ?? "50% 0%",
    ...(natural && width && height ? { aspectRatio: `${width} / ${height}` } : {}),
  } as CSSProperties;

  return (
    <picture className={styles.portrait} data-project-cover={cover} style={style}>
      <img src={photo.src} alt={photo.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={priority ? undefined : "async"} />
    </picture>
  );
}
