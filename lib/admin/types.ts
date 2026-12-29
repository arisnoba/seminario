/** hidden: nowhere. archive: a line in the Archive. home: home cover, detail page, and Archive. */
export type Visibility = "hidden" | "archive" | "home";

export type MediaItem = {
  id: string;
  kind: "image" | "video";
  src: string;
  /** Still frame of a video, used wherever a photo is expected. */
  poster: string | null;
  /** Short silent copy of a video for the home page. Without one, the whole video plays there. */
  clip?: string;
  alt: string;
  /** Point kept in view when the photo is cropped, in percent. */
  focus: { x: number; y: number };
  /** Size in pixels. Unknown for the photos that came with the site. */
  width?: number;
  height?: number;
  /** Shares its row on the detail page with the item after it. Absent when it doesn't. */
  pairNext?: boolean;
};

export type AdminProject = {
  id: string;
  /** Empty until it first goes public. It never changes afterwards, so shared links keep working. */
  slug: string;
  artist: string;
  title: string;
  /** Kept as typed; validated on save. */
  year: string;
  type: string;
  client: string;
  role: string;
  /** Pasted caption, read by `parseCredits`. */
  credits: string;
  instagramUrl: string;
  visibility: Visibility;
  /** The first item is the cover and the Archive hover image. */
  media: MediaItem[];
};

/** Projects in display order, and drafts holding unsaved edits. */
export type AdminContent = { projects: AdminProject[]; drafts: AdminProject[] };
