import type { AdminProject, MediaItem } from "./types";

/** The home page loops this much of a cover video, from its start. */
export const CLIP_SECONDS = 6;
/** Covers are small, so this many pixels on the short side stay sharp. */
const SHORT_SIDE = 480;

/** H.264 needs even sides. */
const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);
const evenWithin = (value: number) => Math.max(2, Math.floor(value / 2) * 2);

export function clipSize(width: number, height: number) {
  const scale = SHORT_SIDE / Math.min(width, height);
  const size = scale < 1 ? even : evenWithin;
  const factor = Math.min(1, scale);
  return { width: size(width * factor), height: size(height * factor) };
}

/** The projects whose cover still plays the whole video on the home page. */
export const coversWithoutClip = (projects: AdminProject[]) =>
  projects.filter(({ visibility, media: [cover] }) => visibility === "home" && cover?.kind === "video" && !cover.clip);

/** Gives the video stored at `src` its clip, wherever it is used. */
export function withClip(projects: AdminProject[], src: string, clip: string): AdminProject[] {
  const isTarget = (item: MediaItem) => item.kind === "video" && item.src === src;
  return projects.map((project) =>
    project.media.some(isTarget)
      ? { ...project, media: project.media.map((item) => (isTarget(item) ? { ...item, clip } : item)) }
      : project);
}
