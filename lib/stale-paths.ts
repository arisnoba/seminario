import { projectHref } from "../data/projects.ts";
import type { AdminProject } from "./admin/types";
import { toPublicProjects } from "./public-project.ts";

/** The pages built from the whole list of projects. `/llms.txt` is made on every request. */
const LIST_PAGES = ["/", "/archive", "/about", "/sitemap.xml"];

/** The prerendered pages that a change leaves out of date. */
export function stalePaths(before: AdminProject[], after: AdminProject[]): string[] {
  const [old, next] = [before, after].map(toPublicProjects);
  if (JSON.stringify(old) === JSON.stringify(next)) return [];

  const pages = (projects: typeof old) => new Map(projects.map((item) => [item.slug, JSON.stringify(item)]));
  const [oldPages, nextPages] = [pages(old), pages(next)];
  const changed = [...new Set([...oldPages.keys(), ...nextPages.keys()])]
    .filter((slug) => slug && oldPages.get(slug) !== nextPages.get(slug));
  return [...LIST_PAGES, ...changed.map(projectHref)];
}
