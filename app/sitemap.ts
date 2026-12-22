import type { MetadataRoute } from "next";
import { projectHref } from "@/data/projects";
import { absoluteUrl } from "@/lib/seo";
import { getPublicProjects } from "@/lib/server/public-content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = (await getPublicProjects()).filter(({ hasPage }) => hasPage);
  return [
    ...["/", "/archive", "/about", "/contact"].map((path) => ({ url: absoluteUrl(path) })),
    ...projects.map(({ slug, cover, media }) => {
      const photos = media.filter(({ kind }) => kind === "image").map(({ src }) => absoluteUrl(src));
      return { url: absoluteUrl(projectHref(slug)), images: photos.length > 0 ? photos : [absoluteUrl(cover.src)] };
    }),
  ];
}
