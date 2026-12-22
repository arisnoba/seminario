import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import type { Photo } from "@/lib/public-project";
import styles from "./portrait.module.css";

export function Portrait({
  photo,
  sizes,
  quality = 75,
  cover,
  priority = false,
  natural = false,
}: {
  photo: Photo;
  /** How wide the photo is shown, so the browser fetches no more pixels than it needs. */
  sizes: string;
  quality?: 75 | 85;
  cover?: string;
  priority?: boolean;
  /** Keeps the photo's own shape instead of cropping it to 4:5. */
  natural?: boolean;
}) {
  const { width, height } = photo;
  const { props: { src, srcSet } } = getImageProps({ src: photo.src, alt: photo.alt, fill: true, sizes, quality });
  const style = {
    "--photo-position": photo.position ?? "50% 0%",
    ...(natural && width && height ? { aspectRatio: `${width} / ${height}` } : {}),
  } as CSSProperties;

  return (
    <picture className={styles.portrait} data-project-cover={cover} style={style}>
      {/* The page transition may put the previous page's photo behind it. */}
      <img suppressHydrationWarning sizes={sizes} srcSet={srcSet} src={src} alt={photo.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={priority ? undefined : "async"} />
    </picture>
  );
}
