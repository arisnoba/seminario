import { randomUUID } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream } from "node:stream/web";
import { neon } from "@neondatabase/serverless";
import { revalidatePath } from "next/cache";
import { MAX_FILE_BYTES } from "@/lib/admin/limits";
import { withClip } from "@/lib/admin/cover-clips";
import { uniqueSlug, validateProject } from "@/lib/admin/project-rules";
import { seedProjects } from "@/lib/admin/seed";
import type { AdminContent, AdminProject, Visibility } from "@/lib/admin/types";
import { parseVariant, type Variant, variantNames } from "@/lib/photo-variants";
import { stalePaths } from "@/lib/stale-paths";
import { parseRange } from "./byte-range";
import { applyEdit, type DocumentStore, neonDocument, servingDatabaseUrl } from "./content-document";
import { readVariant, type VariantStore } from "./photo-variant";
import { createR2, servingR2ConfigFrom } from "./r2";

// Content goes to Neon when `CONTENT_STORAGE=neon`, and files to R2 when `MEDIA_STORAGE=r2`.
// Otherwise both stay in a folder next to the code, kept out of git.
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

const localDocument: DocumentStore<AdminContent> = {
  async read() {
    try {
      return { data: JSON.parse(await readFile(CONTENT_FILE, "utf8")), version: 1 };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      return null;
    }
  },
  // One process writes this file, and `change` already queues its writes.
  async write(content) {
    await mkdir(DATA_DIR, { recursive: true });
    // Renaming is atomic: a crash cannot leave half a file.
    const temporary = `${CONTENT_FILE}.${randomUUID()}`;
    await writeFile(temporary, JSON.stringify(content, null, 2));
    await rename(temporary, CONTENT_FILE);
    return true;
  },
};

const databaseUrl = servingDatabaseUrl(process.env);
const contentDocument = databaseUrl ? neonDocument<AdminContent>(neon(databaseUrl)) : localDocument;
const initialContent = (): AdminContent => ({ projects: seedProjects(), drafts: [] });

/** All projects in display order, plus unsaved drafts. */
export async function readContent(): Promise<AdminContent> {
  return (await contentDocument.read())?.data ?? initialContent();
}

// Route bundles each get their own copy of this module, so the queue lives on globalThis.
const shared = globalThis as typeof globalThis & { contentQueue?: Promise<unknown> };

/** Applies one change at a time, marks the pages it changed, then deletes the files it left without a reference. */
function change(edit: (content: AdminContent) => AdminContent): Promise<void> {
  const run = (shared.contentQueue ?? Promise.resolve()).catch(() => undefined).then(async () => {
    const { before, after } = await applyEdit(contentDocument, initialContent, edit);
    // Each is rebuilt on its next visit.
    for (const page of stalePaths(before.projects, after.projects)) revalidatePath(page);

    const used = new Set(filesOf(after));
    const dropped = filesOf(before).filter((src) => !used.has(src));
    // The change is already saved, so a file that cannot be deleted is only reported.
    const removed = await Promise.allSettled(dropped.map((src) => removeFile(src.slice(MEDIA_URL.length))));
    for (const result of removed) if (result.status === "rejected") console.error("A file was left behind", result.reason);
  });
  shared.contentQueue = run;
  return run;
}

const removeOne = (name: string) => (r2 ? r2.remove(name) : rm(path.join(FILES_DIR, name), { force: true }));
/** A photo goes together with its smaller copies. */
const removeFile = (name: string) => Promise.all([name, ...variantNames(name)].map(removeOne));

const filesOf = ({ projects, drafts }: AdminContent) =>
  [...projects, ...drafts]
    .flatMap(({ media }) => media.flatMap(({ src, poster, clip }) => [src, poster ?? "", clip ?? ""]))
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

/** Reaches drafts too, so saving one later does not lose the clip. */
export const setClip = (src: string, clip: string) =>
  change((content) => {
    const projects = withClip(content.projects, src, clip);
    if (projects.every((project, index) => project === content.projects[index])) {
      throw new ContentError(404, "영상을 찾을 수 없어요.");
    }
    return { projects, drafts: withClip(content.drafts, src, clip) };
  });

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

function newFileName(type: string | null) {
  const extension = EXTENSIONS[type ?? ""];
  if (!extension) throw new ContentError(415, "JPG와 MP4만 올릴 수 있어요.");
  return `${randomUUID()}.${extension}`;
}

/** Where the browser should PUT a file itself, or null when files are kept on this computer. */
export async function createUpload(type: string, size: number) {
  const name = newFileName(type);
  if (!Number.isSafeInteger(size) || size < 1) throw new ContentError(400, "파일 크기가 올바르지 않아요.");
  if (size > MAX_FILE_BYTES) throw new ContentError(413, "파일이 너무 커요.");
  return r2 && { url: await r2.presignPut(name, type, size), src: `${MEDIA_URL}${name}` };
}

/** Stores an upload as it arrives and returns its URL. */
export async function storeFile(type: string | null, body: ReadableStream | null): Promise<string> {
  const name = newFileName(type);
  if (!body) throw new ContentError(400, "파일이 비어 있어요.");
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
      await r2.put(name, await readFile(target), type!);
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
  const variant = parseVariant(name);
  if (variant) return openVariant(name, variant);
  const extension = FILE_NAME.exec(name)?.[1];
  if (!extension) return new Response(null, { status: 404 });
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    // Names are random and files never change.
    "Cache-Control": extension === "jpg" ? PHOTO_CACHE : "public, max-age=31536000, immutable",
    "Content-Type": CONTENT_TYPES[extension],
    "X-Content-Type-Options": "nosniff",
  });
  return r2 ? openRemote(name, range, headers) : openLocal(name, range, headers);
}

/** Photos also stay in Vercel's CDN, so one is read from storage and resized only once per region. */
const PHOTO_CACHE = "public, max-age=31536000, s-maxage=31536000, immutable";

const variantStore: VariantStore = {
  async read(name) {
    if (!r2) return readFile(path.join(FILES_DIR, name)).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    const found = await r2.get(name, null);
    return found.status === 200 ? Buffer.from(await found.arrayBuffer()) : null;
  },
  async write(name, body) {
    if (r2) await r2.put(name, new Uint8Array(body), "image/webp");
    else await writeFile(path.join(FILES_DIR, name), body);
  },
};

async function openVariant(name: string, variant: Variant) {
  const body = await readVariant(name, variant, variantStore);
  if (!body) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: { "Cache-Control": PHOTO_CACHE, "Content-Type": "image/webp", "X-Content-Type-Options": "nosniff" },
  });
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
