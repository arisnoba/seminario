import type { AdminProject, MediaItem, Visibility } from "./types";

const ID = /^[\w-]{1,64}$/;
const SLUG = /^[a-z0-9-]{0,200}$/;
const FILE = /^\/(?:media|projects)(?:\/[\w-]+)*\/[\w-]+\.\w+$/;
const VIDEO = /^\/media\/[\w-]+\.mp4$/;
const MAX_TEXT = 20_000;
const VISIBILITIES: readonly string[] = ["hidden", "archive", "home"] satisfies Visibility[];

type Fields = Record<string, unknown>;

const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string" && value.length <= MAX_TEXT;
const isFile = (value: unknown): value is string => isText(value) && FILE.test(value);
const isPercent = (value: unknown): value is number => typeof value === "number" && value >= 0 && value <= 100;
const isSize = (value: unknown): value is number => typeof value === "number" && value > 0 && Number.isFinite(value);

export const isId = (value: unknown): value is string => typeof value === "string" && ID.test(value);
/** A video uploaded to this site. */
export const isStoredVideo = (value: unknown): value is string => isText(value) && VIDEO.test(value);
export const isVisibility = (value: unknown): value is Visibility =>
  typeof value === "string" && VISIBILITIES.includes(value);

/** Checks the shape of a project sent to the server. Whether it is complete is up to `validateProject`. */
export function parseProject(value: unknown): AdminProject | null {
  if (!isFields(value) || !Array.isArray(value.media)) return null;
  const { id, slug, artist, title, year, type, client, role, credits, instagramUrl, visibility } = value;
  if (!isId(id) || !isText(slug) || !SLUG.test(slug) || !isVisibility(visibility)) return null;
  if (!isText(artist) || !isText(title) || !isText(year) || !isText(type)) return null;
  if (!isText(client) || !isText(role) || !isText(credits) || !isText(instagramUrl)) return null;
  const media = value.media.map(parseMedia);
  if (!media.every((item) => item !== null)) return null;
  return { id, slug, artist, title, year, type, client, role, credits, instagramUrl, visibility, media };
}

function parseMedia(value: unknown): MediaItem | null {
  if (!isFields(value) || !isFields(value.focus)) return null;
  const { id, kind, src, poster, clip, alt, width, height, pairNext } = value;
  const { x, y } = value.focus;
  if (!isId(id) || (kind !== "image" && kind !== "video") || !isFile(src) || !isText(alt)) return null;
  if ((poster !== null && !isFile(poster)) || !isPercent(x) || !isPercent(y)) return null;
  if (kind === "video" && clip !== undefined && !isStoredVideo(clip)) return null;
  const size = isSize(width) && isSize(height) ? { width, height } : {};
  return {
    id, kind, src, poster, alt, focus: { x, y },
    ...(kind === "video" && isStoredVideo(clip) ? { clip } : {}),
    ...size,
    ...(pairNext === true ? { pairNext } : {}),
  };
}
