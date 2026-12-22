import assert from "node:assert/strict";
import { test } from "node:test";
import { instagramUrl, parseCredits, splitHandles } from "./credits.ts";

const caption = `🪸🪐🏹 Cover 3/6 • The Myth of Daphne photographed by @chogiseok and styled by @matthew_josephs

Photographer : Cho Giseok @chogiseok
Photographer Assistants : Park Jisu , Seo Hyedan , Kim Jiyun

Hair & Headpiece : Park Semin @seminario__
Assistant : Jujin @j_nne_9 , Kimyunji @yunjiyamm

Production: @a_prject

Model : Hyerin @lin03_j / M DIRECTORS`;

const handles = (text) => splitHandles(text).flatMap((part) => part.handle ?? []);

test("a pasted caption keeps its groups, roles, and names", () => {
  const groups = parseCredits(caption);
  assert.deepEqual(groups.map((group) => group.length), [1, 2, 2, 1, 1]);
  assert.deepEqual(groups[1][0], { role: "Photographer", name: "Cho Giseok @chogiseok" });
  assert.deepEqual(groups[3][0], { role: "Production", name: "@a_prject" });
});

test("a line without a role is kept as plain text", () => {
  assert.equal(parseCredits(caption)[0][0].role, null);
  assert.deepEqual(parseCredits("https://example.com/a")[0][0], { role: null, name: "https://example.com/a" });
});

test("extra blank lines and Windows line endings do not create empty groups", () => {
  assert.equal(parseCredits("\r\n\r\nHair : A\r\n\r\n\r\n\r\nNail : B\r\n").length, 2);
  assert.deepEqual(parseCredits("  \n "), []);
});

test("every handle on a line is found, with its underscores", () => {
  assert.deepEqual(handles("Jujin @j_nne_9 , Kimyunji @yunjiyamm"), ["j_nne_9", "yunjiyamm"]);
  assert.deepEqual(handles("Park Semin @seminario__"), ["seminario__"]);
  assert.deepEqual(handles("(@lalune__flower)"), ["lalune__flower"]);
});

test("a full stop after a handle is not part of it, but one inside is", () => {
  assert.deepEqual(handles("by @studio.pell."), ["studio.pell"]);
});

test("email addresses and a lone @ are not handles", () => {
  assert.deepEqual(handles("hello@studio.com"), []);
  assert.deepEqual(handles("Shot @ Seoul"), []);
});

test("splitting loses no text", () => {
  for (const line of caption.split("\n")) {
    assert.equal(splitHandles(line).map((part) => part.text).join(""), line);
  }
});

test("a handle links to its Instagram profile", () => {
  assert.equal(instagramUrl("seminario__"), "https://www.instagram.com/seminario__/");
});
