import { randomUUID } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream } from "node:stream/web";
import { MAX_FILE_BYTES } from "@/lib/admin/limits";
import { uniqueSlug, validateProject } from "@/lib/admin/project-rules";
import { seedProjects } from "@/lib/admin/seed";
import type { AdminContent, AdminProject, Visibility } from "@/lib/admin/types";
import { parseRange } from "./byte-range";
import { createR2, servingR2ConfigFrom } from "./r2";

// Content is a stand-in for the remote database: a folder next to the code, kept out of git.
// Files go to R2 when `MEDIA_STORAGE=r2`, and to the same folder otherwise.
const DATA_DIR = path.join(process.cwd(), ".data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const FILES_DIR = path.join(DATA_DIR, "files");
const MEDIA_URL = "/media/";
const FILE_NAME = /^[\w-]+\.(jpg|mp4)$/;

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "video/mp4": "mp4" };
const CONTENT_TYPES: Record<string, string> = { jpg: "image/jpeg", mp4: "video/mp4" };

const config = servingR2ConfigFrom(process.env);
const r2 = config && createR2(config);

/** A request the store refuses. The message is safe to send back. */
export class ContentError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

/** All projects in display order, plus unsaved drafts. */
export async function readContent(): Promise<AdminContent> {
  try {
    return JSON.parse(await readFile(CONTENT_FILE, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return { projects: seedProjects(), drafts: [] };
  }
}

// Route bundles each get their own copy of this module, so the queue lives on globalThis.
const shared = globalThis as typeof globalThis & { contentQueue?: Promise<unknown> };

/** Applies one change at a time, then deletes the files it left without a reference. */
function change(edit: (content: AdminContent) => AdminContent): Promise<void> {
  const run = (shared.contentQueue ?? Promise.resolve()).catch(() => undefined).then(async () => {
    const before = await readContent();
    const after = edit(before);
    await mkdir(DATA_DIR, { recursive: true });
    // Renaming is atomic: a crash cannot leave half a file.
    const temporary = `${CONTENT_FILE}.${randomUUID()}`;
    await writeFile(temporary, JSON.stringify(after, null, 2));
    await rename(temporary, CONTENT_FILE);

    const used = new Set(filesOf(after));
    const dropped = filesOf(before).filter((src) => !used.has(src));
    // The change is already saved, so a file that cannot be deleted is only reported.
    const removed = await Promise.allSettled(dropped.map((src) => removeFile(src.slice(MEDIA_URL.length))));
    for (const result of removed) if (result.status === "rejected") console.error("A file was left behind", result.reason);
  });
  shared.contentQueue = run;
  return run;
}

const removeFile = (name: string) => (r2 ? r2.remove(name) : rm(path.join(FILES_DIR, name), { force: true }));

const filesOf = ({ projects, drafts }: AdminContent) =>
  [...projects, ...drafts]
    .flatMap(({ media }) => media.flatMap(({ src, poster }) => [src, poster ?? ""]))
    .filter((src) => src.startsWith(MEDIA_URL) && FILE_NAME.test(src.slice(MEDIA_URL.length)));

const without = (projects: AdminProject[], id: string) => projects.filter((project) => project.id !== id);

function assertComplete(project: AdminProject) {
  const [problem] = Object.values(validateProject(project));
  if (problem) throw new ContentError(422, problem);
}

/** The address is decided here, once, when a project first goes public. By then its name is known. */
const withSlug = (project: AdminProject, taken: string[]): AdminProject =>
  project.slug || project.visibility === "hidden"
    ? project
    : { ...project, slug: uniqueSlug(project, project.id, taken) };

/** New projects go to the top. Saving ends the draft. */
export function saveProject(project: AdminProject) {
  assertComplete(project);
  return change(({ projects, drafts }) => {
    const existing = projects.find(({ id }) => id === project.id);
    const taken = without(projects, project.id).map(({ slug }) => slug);
    const saved = withSlug({ ...project, slug: existing?.slug ?? "" }, taken);
    return {
      projects: existing ? projects.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...projects],
      drafts: without(drafts, project.id),
    };
  });
}

/** Leaves the other edits of an open draft unsaved. */
export function setVisibility(id: string, visibility: Visibility) {
  return change((content) => {
    const set = (items: AdminProject[]) => items.map((item) => (item.id === id ? { ...item, visibility } : item));
    const project = content.projects.find((item) => item.id === id);
    if (!project) throw new ContentError(404, "프로젝트를 찾을 수 없어요.");
    assertComplete({ ...project, visibility });
    const taken = without(content.projects, id).map(({ slug }) => slug);
    return {
      projects: set(content.projects).map((item) => (item.id === id ? withSlug(item, taken) : item)),
      drafts: set(content.drafts),
    };
  });
}

export const removeProject = (id: string) =>
  change(({ projects, drafts }) => ({ projects: without(projects, id), drafts: without(drafts, id) }));

/** Projects missing from `ids`, added meanwhile on another device, stay on top. */
export const reorderProjects = (ids: string[]) =>
  change(({ projects, drafts }) => {
    const byId = new Map(projects.map((project) => [project.id, project]));
    const listed = new Set(ids);
    return {
      projects: [...projects.filter(({ id }) => !listed.has(id)), ...[...listed].flatMap((id) => byId.get(id) ?? [])],
      drafts,
    };
  });

export const saveDraft = (draft: AdminProject) =>
  change(({ projects, drafts }) => ({ projects, drafts: [draft, ...without(drafts, draft.id)] }));

export const removeDraft = (id: string) =>
  change(({ projects, drafts }) => ({ projects, drafts: without(drafts, id) }));

/** Stores an upload as it arrives and returns its URL. */
export async function storeFile(type: string | null, body: ReadableStream | null): Promise<string> {
  const extension = EXTENSIONS[type ?? ""];
  if (!extension || !body) throw new ContentError(415, "JPG와 MP4만 올릴 수 있어요.");
  const name = `${randomUUID()}.${extension}`;
  const target = path.join(FILES_DIR, name);
  await mkdir(FILES_DIR, { recursive: true });
  let size = 0;
  const limit = new Transform({
    transform(chunk: Buffer, _encoding, done) {
      size += chunk.length;
      if (size > MAX_FILE_BYTES) done(new ContentError(413, "파일이 너무 커요."));
      else done(null, chunk);
    },
  });
  try {
    // Written here first, so the size is checked before anything reaches R2.
    await pipeline(Readable.fromWeb(body), limit, createWriteStream(target));
    if (r2) {
      await r2.put(name, await readFile(target), CONTENT_TYPES[extension]);
      await rm(target);
    }
  } catch (error) {
    await rm(target, { force: true });
    throw error;
  }
  return `${MEDIA_URL}${name}`;
}

/** The response for one stored file, or for part of it when `range` asks. */
export async function openFile(name: string, range: string | null): Promise<Response> {
  const extension = FILE_NAME.exec(name)?.[1];
  if (!extension) return new Response(null, { status: 404 });
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    // Names are random and files never change.
    "Cache-Control": "public, max-age=31536000, immutable",
    "Content-Type": CONTENT_TYPES[extension],
    "X-Content-Type-Options": "nosniff",
  });
  return r2 ? openRemote(name, range, headers) : openLocal(name, range, headers);
}

async function openRemote(name: string, range: string | null, headers: Headers) {
  const found = await r2!.get(name, range);
  if (found.status !== 200 && found.status !== 206) return new Response(null, { status: found.status });
  for (const header of ["Content-Length", "Content-Range"]) {
    const value = found.headers.get(header);
    if (value) headers.set(header, value);
  }
  return new Response(found.body, { status: found.status, headers });
}

async function openLocal(name: string, header: string | null, headers: Headers) {
  const file = path.join(FILES_DIR, name);
  const size = await stat(file).then((found) => found.size, () => null);
  if (size === null) return new Response(null, { status: 404 });

  const range = parseRange(header, size);
  if (range === "unsatisfiable") {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const { start, end } = range ?? { start: 0, end: size - 1 };
  headers.set("Content-Length", String(end - start + 1));
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const body = Readable.toWeb(createReadStream(file, { start, end })) as unknown as BodyInit;
  return new Response(body, { status: range ? 206 : 200, headers });
}
