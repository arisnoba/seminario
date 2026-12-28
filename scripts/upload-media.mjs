// Copies .data/files to R2. Safe to run again: files already there are skipped.
//   node --env-file=.env.local scripts/upload-media.mjs
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createR2, r2ConfigFrom } from "../lib/server/r2.ts";

const FILES = path.join(process.cwd(), ".data", "files");
const TYPES = { ".jpg": "image/jpeg", ".mp4": "video/mp4" };
const AT_ONCE = 6;

const config = r2ConfigFrom(process.env);
if (!config) throw new Error("R2 키가 없어요. .env.local을 확인해주세요.");
const r2 = createR2(config);

const names = (await readdir(FILES)).filter((name) => path.extname(name) in TYPES);
const queue = [...names];
const failed = [];
let uploaded = 0;

async function work() {
  for (let name = queue.pop(); name; name = queue.pop()) {
    try {
      if (await r2.exists(name)) continue;
      await r2.put(name, await readFile(path.join(FILES, name)), TYPES[path.extname(name)]);
      if (++uploaded % 100 === 0) console.log(`${uploaded}개 올림, 남은 파일 ${queue.length}개`);
    } catch (error) {
      failed.push(name);
      console.error(name, error.message);
    }
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, work));

console.log(`전체 ${names.length}개: 새로 올림 ${uploaded}, 이미 있음 ${names.length - uploaded - failed.length}, 실패 ${failed.length}`);
if (failed.length) process.exitCode = 1;
