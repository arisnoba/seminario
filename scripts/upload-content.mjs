// Creates the `content` table and copies .data/content.json into it, once.
// Content already in the database is never overwritten.
//   node --env-file=.env.local scripts/upload-content.mjs
import { readFile } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { neon } from "@neondatabase/serverless";
import { neonDocument } from "../lib/server/content-document.ts";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL이 없어요. .env.local을 확인해주세요.");
const sql = neon(process.env.DATABASE_URL);
const content = JSON.parse(await readFile(path.join(process.cwd(), ".data", "content.json"), "utf8"));

await sql`CREATE TABLE IF NOT EXISTS content (
  id text PRIMARY KEY,
  data jsonb NOT NULL,
  version integer NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
)`;
const document = neonDocument(sql);
const written = await document.write(content, 0);
const stored = await document.read();
console.log(written ? "옮겼어요." : "DB에 이미 내용이 있어 그대로 두었어요.");
console.log(`DB: 프로젝트 ${stored.data.projects.length}, 임시저장 ${stored.data.drafts.length}. 파일과 같음: ${isDeepStrictEqual(stored.data, content)}`);
