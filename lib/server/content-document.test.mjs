import assert from "node:assert/strict";
import { test } from "node:test";
import { applyEdit, servingDatabaseUrl } from "./content-document.ts";

/** Keeps the document in memory and refuses a write made from an old version, as the database does. */
function memory(row = null) {
  return {
    row,
    read: async function () { return this.row; },
    write: async function (data, version) {
      if (version !== (this.row?.version ?? 0)) return false;
      this.row = { data, version: version + 1 };
      return true;
    },
  };
}
const add = (name) => (list) => [...list, name];

test("the first change starts from the initial content", async () => {
  const store = memory();
  const result = await applyEdit(store, () => ["seed"], add("a"));
  assert.deepEqual(result, { before: ["seed"], after: ["seed", "a"] });
  assert.deepEqual(store.row, { data: ["seed", "a"], version: 1 });
});

test("a change made meanwhile elsewhere is kept", async () => {
  const store = memory({ data: [], version: 1 });
  let interrupted = false;
  const { before } = await applyEdit(store, () => [], (list) => {
    if (!interrupted) {
      interrupted = true;
      store.row = { data: ["other"], version: 2 };
    }
    return [...list, "mine"];
  });
  assert.deepEqual(before, ["other"]);
  assert.deepEqual(store.row.data, ["other", "mine"]);
});

test("it gives up, rather than loop, when every write is refused", async () => {
  const store = { read: async () => null, write: async () => false };
  await assert.rejects(applyEdit(store, () => [], add("a")), /could not be saved/);
});

test("a refused edit writes nothing", async () => {
  const store = memory();
  await assert.rejects(applyEdit(store, () => [], () => { throw new Error("incomplete"); }), /incomplete/);
  assert.equal(store.row, null);
});

test("the site switches to the database only when told to", () => {
  const url = "postgresql://host/db";
  assert.equal(servingDatabaseUrl({ DATABASE_URL: url }), null);
  assert.equal(servingDatabaseUrl({ DATABASE_URL: url, CONTENT_STORAGE: "neon" }), url);
  assert.throws(() => servingDatabaseUrl({ CONTENT_STORAGE: "neon" }), /DATABASE_URL/);
});
