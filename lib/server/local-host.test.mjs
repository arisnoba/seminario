import assert from "node:assert/strict";
import { test } from "node:test";
import { isLocalHost } from "./local-host.ts";

const names = new Set(["localhost", "127.0.0.1", "[::1]", "192.168.0.5"]);

test("only this computer's own addresses count as local", () => {
  for (const host of ["localhost:3000", "127.0.0.1:3000", "[::1]:3000", "192.168.0.5:3000"]) {
    assert.ok(isLocalHost(host, names), host);
  }
  for (const host of ["evil.example:3000", "localhost.evil.example", "192.168.0.6:3000", "", null]) {
    assert.ok(!isLocalHost(host, names), String(host));
  }
  assert.ok(isLocalHost("127.0.0.1:3000"));
});
