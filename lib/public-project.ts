import { headlineOf, stillOf } from "./admin/project-rules.ts";
import type { AdminProject, MediaItem } from "./admin/types";

/** The size in pixels is unknown for the photos that came with the site. */
export type Photo = { src: string; alt: string; position?: string; width?: number; height?: number };

export type PublicMedia = { id: string; pairNext?: boolean } & (
  | ({ kind: "image" } & Photo)
  | { kind: "video"; src: string; alt: string; poster: string | null; position?: string; width?: number; height?: number }
);

/** The work leads, then the magazine or brand, and the artist on its own. Any but `title` may be empty. */
export type WorkHeading = { title: string; client: string; artist: string };

/** What visitors get to see of a project. */
export type PublicProject = {
  slug: string;
  /** The magazine or brand when no artist is known. */
  artist: string;
  /** Empty when only a magazine or brand is known. */
  title: string;
  year: string;
  type: string;
  /** Shown on the home page, with a detail page. Otherwise it is only a line in the Archive. */
  hasPage: boolean;
  cover: Photo;
  /** Plays over the cover on the home page when the first item is a video. */
  coverVideo: string | null;
  /** What the detail page and the Archive call the work. */
  heading: WorkHeading;
  // For the detail page. Empty without one, so unpublished details stay out of the Archive's HTML.
  client: string;
  role: string;
  credits: string;
  instagramUrl: string;
  media: PublicMedia[];
};

/** What a cover on the home page shows. */
export type HomeCover = Pick<PublicProject, "slug" | "artist" | "title" | "year" | "cover" | "coverVideo">;

/** Everything handed to the gallery is written into the page's HTML, so the detail page's content stays out. */
export function toHomeCover({ slug, artist, title, year, cover, coverVideo }: PublicProject): HomeCover {
  return { slug, artist, title, year, cover, coverVideo };
}

/** What a row in the Archive shows. */
export type ArchiveRow = Pick<PublicProject, "slug" | "type" | "year" | "hasPage" | "cover"> & {
  heading: Pick<WorkHeading, "title" | "artist">;
};

/** Trimmed for the same reason as `toHomeCover`. */
export function toArchiveRow({ slug, type, year, hasPage, cover, heading: { title, artist } }: PublicProject): ArchiveRow {
  return { slug, type, year, hasPage, cover, heading: { title, artist } };
}

/** Many titles are just the magazine's name, so that name is not shown twice. */
function headingOf(project: AdminProject): WorkHeading {
  const [title, client, artist] = [project.title.trim(), project.client.trim(), project.artist.trim()];
  if (!title && !client) return { title: artist, client: "", artist: "" };
  const repeated = !title || title.toLowerCase() === client.toLowerCase();
  return { title: title || client, client: repeated ? "" : client, artist };
}

const positionOf = ({ focus }: MediaItem) => `${focus.x}% ${focus.y}%`;

export function toPublicProjects(projects: AdminProject[]): PublicProject[] {
  return projects.flatMap((project) => {
    const [first] = project.media;
    const still = first && stillOf(first);
    if (project.visibility === "hidden" || !still) return [];

    const artist = headlineOf(project);
    const title = project.title.trim();
    const altOf = (item: MediaItem) => item.alt.trim() || `${artist} — ${title || project.year.trim()}`;
    const hasPage = project.visibility === "home";
    const heading = headingOf(project);
    return {
      slug: project.slug,
      artist,
      title,
      year: project.year.trim(),
      type: project.type,
      hasPage,
      cover: { src: still, alt: altOf(first), position: positionOf(first) },
      coverVideo: hasPage && first.kind === "video" ? first.clip ?? first.src : null,
      heading: hasPage ? heading : { ...heading, client: "" },
      // Already the headline when there is no artist.
      client: hasPage && project.artist.trim() ? project.client.trim() : "",
      role: hasPage ? project.role.trim() : "",
      credits: hasPage ? project.credits : "",
      instagramUrl: hasPage ? project.instagramUrl.trim() : "",
      media: hasPage ? project.media.map((item) => toPublicMedia(item, altOf(item))) : [],
    };
  });
}

function toPublicMedia(item: MediaItem, alt: string): PublicMedia {
  const { id, src, poster, width, height, pairNext } = item;
  return item.kind === "video"
    ? { id, kind: "video", src, alt, poster, position: positionOf(item), width, height, pairNext }
    : { id, kind: "image", src, alt, position: positionOf(item), width, height, pairNext };
}

/** The names worked with most often, first. A project may name several, split by commas. */
export function frequentClients(projects: PublicProject[], limit = 12): string[] {
  const names = projects.filter(({ hasPage }) => hasPage).flatMap(({ artist, title, client }) =>
    // Without an artist or a title, the headline is the client.
    (client || (title ? "" : artist)).split(",").map((name) => name.trim()).filter(Boolean));
  const counts = names.reduce((all, name) => all.set(name, (all.get(name) ?? 0) + 1), new Map<string, number>());
  return [...counts].sort(([, a], [, b]) => b - a).slice(0, limit).map(([name]) => name);
}
