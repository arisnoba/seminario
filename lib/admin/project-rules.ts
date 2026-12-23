import type { AdminProject, MediaItem } from "./types";

export const PROJECT_TYPES = ["Album Artwork", "Music Video", "Editorial", "Campaign"] as const;

export const PROJECT_ROLES = ["Hair Artist", "Wig", "Headgear"] as const;

export type ProjectErrors = Partial<Record<"media" | "artist" | "title" | "year" | "instagramUrl", string>>;

export function createProject(id: string, year: number): AdminProject {
  return {
    id,
    slug: "",
    artist: "",
    title: "",
    year: String(year),
    type: PROJECT_TYPES[0],
    client: "",
    role: PROJECT_ROLES[0],
    credits: "",
    instagramUrl: "",
    visibility: "archive",
    media: [],
  };
}

/** The roles held in `role`, which keeps them as the comma-separated text the site shows. */
export const parseRoles = (role: string): string[] => [...new Set(role.split(",").map((name) => name.trim()).filter(Boolean))];

/** Adds or removes a role. Listed roles keep their set order, and older free-text ones follow. */
export function toggleRole(role: string, name: string): string {
  const current = parseRoles(role);
  const next = current.includes(name) ? current.filter((item) => item !== name) : [...current, name];
  const listed = PROJECT_ROLES.filter((item) => next.includes(item));
  const others = next.filter((item) => !listed.some((known) => known === item));
  return [...listed, ...others].join(", ");
}

/** Whose name leads: the artist, or the magazine or brand when no artist is known. */
export const headlineOf = ({ artist, client }: Pick<AdminProject, "artist" | "client">) => artist.trim() || client.trim();

/** The still that stands for an item: the photo itself, or a video's poster. */
export const stillOf = (item: MediaItem) => (item.kind === "video" ? item.poster : item.src);

export function validateProject(project: AdminProject): ProjectErrors {
  const artist = project.artist.trim();
  const title = project.title.trim();
  const headline = headlineOf(project);
  const errors: ProjectErrors = {};

  if (project.instagramUrl.trim() && !isInstagramUrl(project.instagramUrl.trim())) {
    errors.instagramUrl = "https://www.instagram.com/ 으로 시작하는 주소를 넣어주세요.";
  }
  if (project.visibility === "hidden") {
    if (!headline && !title) errors.artist = "목록에서 찾을 수 있게 아티스트, 매체 · 브랜드, 제목 중 하나를 입력해주세요.";
    return errors;
  }

  const cover = project.media[0];
  if (!cover) errors.media = "대표 이미지를 올려주세요.";
  else if (!stillOf(cover)) errors.media = "이 영상은 대표 이미지로 쓸 수 없어요. 사진을 맨 앞에 두세요.";
  if (!headline) errors.artist = "아티스트를 입력해주세요. 모르면 매체나 브랜드를 입력해주세요.";
  // A magazine or brand can stand alone with the year.
  if (!title && (artist || !headline)) errors.title = "제목을 입력해주세요.";
  if (!/^(19|20)\d{2}$/.test(project.year.trim())) errors.year = "연도 네 자리를 입력해주세요.";
  return errors;
}

function isInstagramUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /^(www\.)?instagram\.com$/.test(url.hostname);
  } catch {
    return false;
  }
}

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const rest = items.filter((_, index) => index !== from);
  return [...rest.slice(0, to), items[from], ...rest.slice(to)];
}

/** Moves an item of a filtered view. Items outside the view keep their places. */
export function moveWithin(order: readonly string[], visible: readonly string[], from: number, to: number): string[] {
  const shown = new Set(visible);
  const moved = moveItem(visible, from, to)[Symbol.iterator]();
  return order.map((id) => (shown.has(id) ? (moved.next().value as string) : id));
}

export function uniqueSlug(
  project: Pick<AdminProject, "artist" | "title" | "client" | "year">,
  id: string,
  taken: readonly string[],
): string {
  const base = `${headlineOf(project)} ${project.title.trim() || project.year}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `work-${id.slice(0, 8)}`;
  let slug = base;
  for (let suffix = 2; taken.includes(slug); suffix += 1) slug = `${base}-${suffix}`;
  return slug;
}
