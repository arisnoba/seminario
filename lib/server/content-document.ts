import type { NeonQueryFunction } from "@neondatabase/serverless";

/** The whole content, kept as one document. `version` counts the writes. */
export type DocumentStore<T> = {
  read(): Promise<{ data: T; version: number } | null>;
  /** False when the document is no longer at `version`. 0 means it does not exist yet. */
  write(data: T, version: number): Promise<boolean>;
};

const ATTEMPTS = 5;

/** Applies `edit` to the latest content, again if someone else saved in between. */
export async function applyEdit<T>(store: DocumentStore<T>, initial: () => T, edit: (data: T) => T) {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const row = await store.read();
    const before = row?.data ?? initial();
    const after = edit(before);
    if (await store.write(after, row?.version ?? 0)) return { before, after };
  }
  throw new Error("The content could not be saved: it kept changing.");
}

/** One row of the `content` table. `scripts/upload-content.mjs` creates the table. */
export function neonDocument<T>(sql: NeonQueryFunction<false, false>, id = "site"): DocumentStore<T> {
  return {
    async read() {
      const [row] = await sql`SELECT data, version FROM content WHERE id = ${id}`;
      return row ? { data: row.data as T, version: row.version as number } : null;
    },
    async write(data, version) {
      const json = JSON.stringify(data);
      const written = version
        ? await sql`UPDATE content SET data = ${json}::jsonb, version = version + 1, updated_at = now()
            WHERE id = ${id} AND version = ${version} RETURNING id`
        : await sql`INSERT INTO content (id, data, version) VALUES (${id}, ${json}::jsonb, 1)
            ON CONFLICT (id) DO NOTHING RETURNING id`;
      return written.length === 1;
    },
  };
}

/**
 * The database the site uses when `CONTENT_STORAGE=neon`, otherwise null.
 * The address alone does not switch, because existing content has to be copied over first.
 */
export function servingDatabaseUrl(env: Record<string, string | undefined>): string | null {
  if (env.CONTENT_STORAGE !== "neon") return null;
  if (!env.DATABASE_URL) throw new Error("CONTENT_STORAGE=neon needs DATABASE_URL.");
  return env.DATABASE_URL;
}
