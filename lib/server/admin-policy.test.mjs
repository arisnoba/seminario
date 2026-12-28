import assert from "node:assert/strict";
import { test } from "node:test";
import { adminMode, isAdmin } from "./admin-policy.ts";

const login = { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret", BETTER_AUTH_SECRET: "s".repeat(32), BETTER_AUTH_URL: "https://seminario.kr", ADMIN_EMAILS: "a@gmail.com" };

test("the development server needs no login unless asked for one", () => {
  assert.equal(adminMode({ ...login, NODE_ENV: "development" }), "open");
  assert.equal(adminMode({ ...login, NODE_ENV: "development", ADMIN_LOGIN: "on" }), "login");
});

test("anywhere else the admin needs a login", () => {
  assert.equal(adminMode({ ...login, NODE_ENV: "production" }), "login");
  assert.equal(adminMode(login), "login");
});

test("a missing setting closes the admin instead of opening it", () => {
  for (const name of Object.keys(login)) {
    assert.equal(adminMode({ ...login, [name]: "", NODE_ENV: "production" }), "closed", name);
    assert.equal(adminMode({ ...login, [name]: "", NODE_ENV: "development", ADMIN_LOGIN: "on" }), "closed", name);
  }
  assert.equal(adminMode({ ...login, ADMIN_EMAILS: " , ", NODE_ENV: "production" }), "closed");
});

test("only a listed, verified address is an admin", () => {
  const env = { ADMIN_EMAILS: " Owner@Gmail.com , second@gmail.com " };
  const user = (email, emailVerified = true) => ({ email, emailVerified });
  assert.equal(isAdmin(user("owner@gmail.com"), env), true);
  assert.equal(isAdmin(user("SECOND@gmail.com"), env), true);
  assert.equal(isAdmin(user("other@gmail.com"), env), false);
  assert.equal(isAdmin(user("owner@gmail.com", false), env), false);
  assert.equal(isAdmin(null, env), false);
  assert.equal(isAdmin(user(""), {}), false);
});
