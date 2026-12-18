import type { CSSProperties } from "react";
import type { Photo } from "@/data/projects";
import styles from "./portrait.module.css";

export function Portrait({
  photo,
  mobilePhoto,
  cover,
  priority = false,
}: {
  photo: Photo;
  mobilePhoto?: Omit<Photo, "alt">;
  cover?: string;
  priority?: boolean;
}) {
  const focus = {
    "--photo-position": photo.position ?? "50% 0%",
    "--photo-mobile-position":
      mobilePhoto?.mobilePosition ?? mobilePhoto?.position ?? photo.mobilePosition ?? photo.position ?? "50% 0%",
  } as CSSProperties;

  return (
    <picture className={styles.portrait} data-project-cover={cover} style={focus}>
      {mobilePhoto && <source media="(max-width: 760px)" srcSet={mobilePhoto.src} />}
      <img src={photo.src} alt={photo.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={priority ? undefined : "async"} />
    </picture>
  );
}
