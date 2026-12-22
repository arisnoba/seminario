import { projects, type Photo } from "../../data/projects.ts";
import type { AdminProject, MediaItem } from "./types";

function toMedia(photo: Photo, id: string): MediaItem {
  const [x, y] = (photo.position ?? "50% 0%").split(" ").map(Number.parseFloat);
  return { id, kind: "image", src: photo.src, poster: null, alt: photo.alt, focus: { x, y } };
}

/** The site's current projects, as the admin's starting content. */
export const seedProjects = (): AdminProject[] =>
  projects.map((project) => ({
    id: project.slug,
    slug: project.slug,
    artist: project.artist,
    title: project.title,
    year: String(project.year),
    type: project.type,
    client: project.client,
    role: project.role,
    credits: project.credits.map(({ role, name }) => `${role} : ${name}`).join("\n"),
    instagramUrl: project.instagramUrl ?? "",
    visibility: project.featured ? "home" : "archive",
    media: [
      toMedia(project.cover, `${project.slug}-cover`),
      toMedia(project.silhouette, `${project.slug}-silhouette`),
      toMedia(project.texture, `${project.slug}-texture`),
    ],
  }));
