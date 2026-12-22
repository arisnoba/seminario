// Loads downloaded Instagram posts into the local store as hidden projects.
//   node scripts/import-instagram.mjs [--dry-run]
// Safe to run again: projects edited or deleted in the admin are left alone.
import { constants } from "node:fs";
import { access, copyFile, glob, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { mergeImport, sameImport, parseAccounts, toImportedProject } from "../lib/admin/instagram-import.ts";
import { parseProject } from "../lib/admin/parse-project.ts";
import { seedProjects } from "../lib/admin/seed.ts";

const ROOT = path.join(import.meta.dirname, "..");
const SOURCE = path.join(ROOT, "public/portfolio");
const DATA = path.join(ROOT, ".data");
const FILES = path.join(DATA, "files");
const CONTENT = path.join(DATA, "content.json");
const PREVIOUS = path.join(DATA, "instagram-import.json");
const dryRun = process.argv.includes("--dry-run");

const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT" && fallback !== undefined) return fallback;
    throw error;
  }
};
const writeJson = async (file, value) => {
  await writeFile(`${file}.tmp`, JSON.stringify(value, null, 2));
  await rename(`${file}.tmp`, file);
};

const accounts = parseAccounts(await readFile(path.join(ROOT, "data/instagram-accounts.csv"), "utf8"));
const posts = [];
for await (const file of glob("*/*/post.json", { cwd: SOURCE })) posts.push(await readJson(path.join(SOURCE, file)));
posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

const copies = new Map();
const imported = posts.map((post) => {
  const project = toImportedProject(post, accounts, (src) => {
    const source = path.join(SOURCE, path.relative("/portfolio", src));
    if (!source.startsWith(SOURCE + path.sep)) throw new Error(`${post.shortcode}: 잘못된 경로 ${src}`);
    const name = `${post.shortcode}-${path.basename(src)}`;
    copies.set(name, source);
    return `/media/${name}`;
  });
  if (!parseProject(project)) throw new Error(`${post.shortcode}: 프로젝트 형식이 올바르지 않아요.`);
  return project;
});
await Promise.all([...copies.values()].map((source) => access(source)));

const content = await readJson(CONTENT, { projects: seedProjects(), drafts: [] });
const previous = await readJson(PREVIOUS, []);
const { projects, ...count } = mergeImport(
  content.projects, previous, imported, new Set(content.drafts.map(({ id }) => id)),
);

if (!dryRun) {
  await mkdir(FILES, { recursive: true });
  // Files go first, so the content never points at a missing one. Those of deleted projects are not copied.
  const used = new Set(projects.flatMap(({ media }) => media.flatMap(({ src, poster }) => [src, poster])));
  for (const [name, source] of copies) {
    if (used.has(`/media/${name}`)) await copyFile(source, path.join(FILES, name), constants.COPYFILE_FICLONE);
  }
  await writeJson(CONTENT, { ...content, projects });
  // Remember what was written, not what an edited or deleted project would have been.
  const written = new Map(projects.map((project) => [project.id, project]));
  const known = new Map(previous.map((project) => [project.id, project]));
  await writeJson(PREVIOUS, imported.map((project) =>
    sameImport(project, written.get(project.id)) ? project : known.get(project.id) ?? project));
}

const tally = (test) => imported.filter(test).length;
console.log(dryRun ? "미리보기 (저장 안 함)" : "적재 완료", { posts: posts.length, files: copies.size, total: projects.length, ...count });
console.log({
  artistAndTitle: tally(({ artist, title }) => artist && title),
  artistOnly: tally(({ artist, title }) => artist && !title),
  clientOnly: tally(({ artist, client }) => !artist && client),
  neither: tally(({ artist, client }) => !artist && !client),
  credits: tally(({ credits }) => credits),
});
