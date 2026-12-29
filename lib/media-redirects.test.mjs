import assert from "node:assert/strict";
import { test } from "node:test";
import { mediaRedirects } from "./media-redirects.ts";

const env = { MEDIA_STORAGE: "r2", R2_PUBLIC_URL: "https://media.example/" };

test("videos are sent to the public address of the bucket", () => {
  assert.deepEqual(mediaRedirects(env), [
    { source: "/media/:file([\\w-]+\\.mp4)", destination: "https://media.example/:file", missing: [{ type: "query", key: "direct" }], permanent: false },
  ]);
});

test("without R2 or a public address the site serves videos itself", () => {
  assert.deepEqual(mediaRedirects({ ...env, MEDIA_STORAGE: undefined }), []);
  assert.deepEqual(mediaRedirects({ ...env, R2_PUBLIC_URL: "" }), []);
});
