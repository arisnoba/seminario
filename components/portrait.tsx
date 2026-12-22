import type { CSSProperties } from "react";
import type { Photo } from "@/lib/public-project";
import styles from "./portrait.module.css";

export function Portrait({
  photo,
  cover,
  priority = false,
}: {
  photo: Photo;
  cover?: string;
  priority?: boolean;
}) {
  const focus = { "--photo-position": photo.position ?? "50% 0%" } as CSSProperties;

  return (
    <picture className={styles.portrait} data-project-cover={cover} style={focus}>
      <img src={photo.src} alt={photo.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={priority ? undefined : "async"} />
    </picture>
  );
}
