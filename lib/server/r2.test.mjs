import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { createR2, r2ConfigFrom, servingR2ConfigFrom } from "./r2.ts";

const env = { R2_ACCOUNT_ID: "acc", R2_ACCESS_KEY_ID: "key", R2_SECRET_ACCESS_KEY: "secret", R2_BUCKET: "bucket" };

// A small stand-in for R2's S3 API, so requests are checked as they arrive over HTTP.
const seen = [];
let status = 200;
const server = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  seen.push({ method: request.method, url: request.url, headers: request.headers, body: Buffer.concat(chunks).toString() });
  response.writeHead(status);
  response.end("stored");
});
let r2;
before(async () => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  r2 = createR2({ ...r2ConfigFrom(env), endpoint: `http://127.0.0.1:${server.address().port}` });
});
after(() => server.close());

const last = () => seen.at(-1);

test("R2 is used only when every key is present", () => {
  assert.equal(r2ConfigFrom(env).endpoint, "https://acc.r2.cloudflarestorage.com");
  for (const name of Object.keys(env)) assert.equal(r2ConfigFrom({ ...env, [name]: "" }), null);
});

test("the site switches to R2 only when told to, so files can be copied first", () => {
  assert.equal(servingR2ConfigFrom(env), null);
  assert.equal(servingR2ConfigFrom({ ...env, MEDIA_STORAGE: "r2" }).bucket, "bucket");
  assert.throws(() => servingR2ConfigFrom({ MEDIA_STORAGE: "r2" }), /R2_/);
});

test("an upload is a signed PUT with its type", async () => {
  status = 200;
  await r2.put("a.jpg", Buffer.from("photo"), "image/jpeg");
  assert.equal(last().method, "PUT");
  assert.equal(last().url, "/bucket/a.jpg");
  assert.equal(last().body, "photo");
  assert.equal(last().headers["content-type"], "image/jpeg");
  assert.match(last().headers.authorization, /^AWS4-HMAC-SHA256 Credential=key\//);
});

test("a read passes the range on and returns partial and unsatisfiable answers", async () => {
  for (status of [200, 206, 404, 416]) assert.equal((await r2.get("a.mp4", "bytes=0-1")).status, status);
  assert.equal(last().headers.range, "bytes=0-1");
});

test("removing a missing file is not an error", async () => {
  status = 204;
  await r2.remove("a.jpg");
  assert.equal(last().method, "DELETE");
  status = 404;
  await r2.remove("a.jpg");
});

test("exists tells stored files from missing ones", async () => {
  status = 200;
  assert.equal(await r2.exists("a.jpg"), true);
  status = 404;
  assert.equal(await r2.exists("a.jpg"), false);
});

test("a refused request is an error, not a missing file", async () => {
  status = 403;
  await assert.rejects(r2.put("a.jpg", Buffer.from("x"), "image/jpeg"), /403/);
  await assert.rejects(r2.get("a.jpg", null), /403/);
  await assert.rejects(r2.remove("a.jpg"), /403/);
  await assert.rejects(r2.exists("a.jpg"), /403/);
});

test("an upload address is short-lived and fixes the type and size", async () => {
  const url = new URL(await r2.presignPut("a.jpg", "image/jpeg", 5));
  assert.equal(url.pathname, "/bucket/a.jpg");
  assert.equal(url.searchParams.get("X-Amz-Expires"), "600");
  assert.equal(url.searchParams.get("X-Amz-SignedHeaders"), "content-length;content-type;host");
  assert.match(url.searchParams.get("X-Amz-Signature"), /^[0-9a-f]{64}$/);
  assert.doesNotMatch(url.href, /secret/);
});

// Next replaces fetch on the server. It reads a Request's body as a stream, and keeps a copy of
// every response body, so plain Node tests pass where the running site fails.
async function asInsideNext(run) {
  const plain = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const response = input instanceof Request
      ? await plain(input.url, { method: input.method, headers: input.headers, body: input.body, duplex: "half" })
      : await plain(input, init);
    if (!response.body) return response;
    const [body] = response.body.tee();
    return new Response(body, response);
  };
  try {
    await run();
  } finally {
    globalThis.fetch = plain;
  }
}

test("an upload inside Next still states its length", () => asInsideNext(async () => {
  status = 200;
  await r2.put("a.jpg", Buffer.from("photo"), "image/jpeg");
  assert.equal(last().headers["content-length"], "5");
}));

test("a missing or refused file inside Next answers instead of hanging", { timeout: 2000 }, () => asInsideNext(async () => {
  status = 404;
  assert.equal((await r2.get("a.jpg", null)).body, null);
  status = 403;
  await assert.rejects(r2.get("a.jpg", null), /403/);
}));
