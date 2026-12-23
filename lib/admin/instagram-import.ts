import { PROJECT_ROLES } from "./project-rules.ts";
import type { AdminProject, MediaItem } from "./types";

/** A downloaded post, as written in its post.json. */
export type InstagramPost = {
  shortcode: string;
  year: number;
  publishedAt: string;
  caption: string;
  instagramUrl: string;
  media: { index: number; kind: "image" | "video"; src: string; poster?: string | null; width?: number; height?: number }[];
};

export type Account = { name: string; kind: string };
export type Accounts = ReadonlyMap<string, Account>;

const ACCOUNT_KINDS = ["", "매체", "아티스트", "브랜드", "스태프"];
const ROLE_LINE = /^\s*[^:：@]{1,40}\s*[:：](?!\/\/)/;
const ROLE_WORD = /\b(hair|make\s?-?up|photo\w*|styl\w+|director|stylist|model|editor|assistant)\b|헤어|메이크업|사진|포토|스타일|모델/gi;
const HANDLE = /@([\w.]+)/g;
// A longer caption is a credit list even in a language the words above do not cover.
const CREDIT_LINES = 4;

/** Reads the account table: handle, display name, kind, then columns meant for people. */
export function parseAccounts(csv: string): Accounts {
  const [, ...rows] = parseCsv(csv.replace(/^\uFEFF/, ""));
  return new Map(rows.map(([handle, name = "", kind = ""]) => {
    if (!ACCOUNT_KINDS.includes(kind.trim())) throw new Error(`${handle}: 알 수 없는 구분 "${kind}"`);
    return [handle.trim().toLowerCase(), { name: name.trim(), kind: kind.trim() }];
  }));
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [[]];
  for (const [, quoted, plain, end] of text.matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g)) {
    rows[rows.length - 1].push(quoted === undefined ? plain : quoted.replaceAll('""', '"'));
    if (end !== ",") rows.push([]);
  }
  return rows.filter((row) => row[0]?.trim());
}

const isCreditLine = (line: string) => ROLE_LINE.test(line) || line.match(ROLE_WORD) !== null;

export function hasCredits(caption: string) {
  const lines = caption.split("\n").filter((line) => line.trim());
  return lines.some((line) => ROLE_LINE.test(line)) ||
    (caption.match(ROLE_WORD)?.length ?? 0) >= 2 || lines.length >= CREDIT_LINES;
}

/** Fills in only what the caption and the account table say. Everything starts out hidden. */
export function toImportedProject(
  post: InstagramPost,
  accounts: Accounts,
  fileUrl: (src: string) => string,
): AdminProject {
  const credited = hasCredits(post.caption);
  const lines = post.caption.split("\n");
  const firstCredit = lines.findIndex(isCreditLine);
  // In a credit list, only the lines above it say whose work it is. The rest is crew.
  const subject = credited && firstCredit >= 0 ? lines.slice(0, firstCredit).join("\n") : post.caption;
  const tagged = [...subject.matchAll(HANDLE)]
    .flatMap(([, handle]) => accounts.get(handle.toLowerCase().replace(/\.+$/, "")) ?? []);
  const names = (kind: string) =>
    [...new Set(tagged.filter((account) => account.kind === kind && account.name).map(({ name }) => name))].join(", ");

  const artist = names("아티스트");
  const magazine = names("매체");
  const client = [magazine, names("브랜드")].filter(Boolean).join(", ");
  return {
    id: post.shortcode,
    slug: "",
    artist,
    title: artist ? client : "",
    year: String(post.year),
    type: magazine ? "Editorial" : "",
    client,
    role: PROJECT_ROLES[0],
    credits: credited ? post.caption.trim() : "",
    instagramUrl: `https://www.instagram.com/p/${post.shortcode}/`,
    visibility: "hidden",
    media: post.media.map((item) => toMedia(post.shortcode, item, fileUrl)),
  };
}

function toMedia(
  shortcode: string,
  { index, kind, src, poster, width, height }: InstagramPost["media"][number],
  fileUrl: (src: string) => string,
): MediaItem {
  return {
    id: `${shortcode}-${String(index).padStart(2, "0")}`,
    kind,
    src: fileUrl(src),
    poster: kind === "video" && poster ? fileUrl(poster) : null,
    alt: "",
    focus: { x: 50, y: 50 },
    ...(width && height ? { width, height } : {}),
  };
}

export type ImportResult = {
  projects: AdminProject[];
  added: number;
  updated: number;
  unchanged: number;
  /** Edited in the admin since the last import, so left alone. */
  edited: number;
  /** Deleted in the admin since the last import, so not brought back. */
  deleted: number;
};

/** Publishing a project is not an edit of what was imported. */
export const sameImport = (a: AdminProject, b: AdminProject | undefined) =>
  b !== undefined && JSON.stringify({ ...a, visibility: b.visibility, slug: b.slug }) === JSON.stringify(b);

/** Adds imported projects below the existing ones. `previous` is what the last import wrote. */
export function mergeImport(
  existing: readonly AdminProject[],
  previous: readonly AdminProject[],
  imported: readonly AdminProject[],
  draftIds: ReadonlySet<string>,
): ImportResult {
  const current = new Map(existing.map((project) => [project.id, project]));
  const before = new Map(previous.map((project) => [project.id, project]));
  const replaced = new Map<string, AdminProject>();
  const added: AdminProject[] = [];
  const count = { updated: 0, unchanged: 0, edited: 0, deleted: 0 };

  for (const project of imported) {
    const stored = current.get(project.id);
    if (!stored) {
      if (before.has(project.id)) count.deleted += 1;
      else added.push(project);
    } else if (sameImport(stored, project)) count.unchanged += 1;
    else if (draftIds.has(project.id) || !sameImport(stored, before.get(project.id))) count.edited += 1;
    else {
      replaced.set(project.id, { ...project, visibility: stored.visibility, slug: stored.slug });
      count.updated += 1;
    }
  }
  return {
    projects: [...existing.map((project) => replaced.get(project.id) ?? project), ...added],
    added: added.length,
    ...count,
  };
}
