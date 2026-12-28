import assert from "node:assert/strict";
import { test } from "node:test";
import { repository } from "./repository.ts";

/** Runs `putFile` against a stand-in server and bucket, and lists the addresses it called. */
async function upload(upload, bucket) {
  const plain = globalThis.fetch;
  const warn = console.warn;
  const called = [];
  globalThis.fetch = async (address) => {
    called.push(address);
    if (address === "/api/admin/uploads") return Response.json({ upload });
    if (address === "/api/admin/files") return Response.json({ src: "/media/server.jpg" });
    return bucket();
  };
  console.warn = () => {};
  try {
    return { src: await repository.putFile(new Blob(["x"], { type: "image/jpeg" })), called };
  } finally {
    globalThis.fetch = plain;
    console.warn = warn;
  }
}
const direct = { url: "https://bucket.example/a.jpg", src: "/media/a.jpg" };

test("a file goes straight to the bucket", async () => {
  const result = await upload(direct, () => new Response(null, { status: 200 }));
  assert.deepEqual(result, { src: "/media/a.jpg", called: ["/api/admin/uploads", direct.url] });
});

test("a blocked or refused direct upload goes through the server", async () => {
  for (const bucket of [() => { throw new TypeError("Failed to fetch"); }, () => new Response(null, { status: 403 })]) {
    assert.equal((await upload(direct, bucket)).src, "/media/server.jpg");
  }
});

test("without remote storage the server takes the file", async () => {
  const result = await upload(null);
  assert.deepEqual(result, { src: "/media/server.jpg", called: ["/api/admin/uploads", "/api/admin/files"] });
});
