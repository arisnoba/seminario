import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeImport, parseAccounts, toImportedProject } from "./instagram-import.ts";
import { parseProject } from "./parse-project.ts";

const accounts = parseAccounts(`\uFEFF계정,표시 이름,구분,메모
voguekorea,Vogue Korea,매체,
harpersbazaarkorea,"Harper's ""Bazaar"" Korea",매체,"a, b"
cortis,CORTIS,아티스트,
prada,Prada,브랜드,
chogiseok,Cho Gi-Seok,스태프,
unknown,,,\r\n`);

const post = (caption, media = [{ index: 1, kind: "image", src: "/01.jpg", width: 4, height: 5 }]) => ({
  shortcode: "Cw_j-1", year: 2026, publishedAt: "2026-01-01T00:00:00Z", caption, instagramUrl: "x", media,
});
const read = (caption, media) => toImportedProject(post(caption, media), accounts, (src) => `/media/Cw_j-1-${src.slice(1)}`);
const facts = ({ artist, title, client, type, credits }) => ({ artist, title, client, type, credits });

test("quoted cells keep their commas and quotes", () => {
  assert.equal(accounts.get("harpersbazaarkorea").name, `Harper's "Bazaar" Korea`);
  assert.equal(accounts.size, 6);
});

test("a misspelled kind stops the import", () => {
  assert.throws(() => parseAccounts("계정,이름,구분\na,A,매채"), /매채/);
});

test("tagged accounts become the artist and the client", () => {
  assert.deepEqual(facts(read("@voguekorea  @cortis")), {
    artist: "CORTIS", title: "Vogue Korea", client: "Vogue Korea", type: "Editorial", credits: "",
  });
  assert.deepEqual(facts(read("@prada")), { artist: "", title: "", client: "Prada", type: "", credits: "" });
});

test("nothing is made up for crew, unnamed accounts, or an emoji", () => {
  for (const caption of ["@chogiseok", "@unknown @stranger", "🦋", ""]) {
    assert.deepEqual(facts(read(caption)), { artist: "", title: "", client: "", type: "", credits: "" }, caption);
  }
});

test("a credit list is kept whole, and its crew is not the subject", () => {
  const caption = "@voguekorea\n\nPhotographer : A @chogiseok\nModel : B @cortis";
  assert.deepEqual(facts(read(caption)), {
    artist: "", title: "", client: "Vogue Korea", type: "Editorial", credits: caption,
  });
});

test("an imported project is hidden and passes the server's own check", () => {
  const project = read("", [{ index: 2, kind: "video", src: "/02.mp4", poster: "/02-poster.jpg", width: 4, height: 5 }]);
  assert.equal(project.visibility, "hidden");
  assert.equal(project.media[0].poster, "/media/Cw_j-1-02-poster.jpg");
  assert.deepEqual(parseProject(project), project);
  assert.equal(project.role, "Hair Artist");
});

test("importing again updates untouched projects only", () => {
  const item = (id, artist = "") => ({ ...read(""), id, artist });
  const first = ["a", "b", "c", "d"].map((id) => item(id));
  const existing = [item("own"), item("a"), item("b", "typed by hand"), item("d")];
  const next = ["a", "b", "c", "d", "e"].map((id) => item(id, "table"));
  const { projects, ...count } = mergeImport(existing, first, next, new Set(["d"]));
  assert.deepEqual(projects.map(({ id, artist }) => [id, artist]), [
    ["own", ""], ["a", "table"], ["b", "typed by hand"], ["d", ""], ["e", "table"],
  ]);
  assert.deepEqual(count, { added: 1, updated: 1, unchanged: 0, edited: 2, deleted: 1 });
});

test("a published project still takes updates, and stays published at its address", () => {
  const first = read("@prada");
  const stored = { ...first, visibility: "home", slug: "prada-2026" };
  const { projects, updated } = mergeImport([stored], [first], [{ ...first, artist: "CORTIS" }], new Set());
  assert.equal(updated, 1);
  assert.deepEqual(projects[0], { ...stored, artist: "CORTIS" });
  assert.equal(mergeImport(projects, [{ ...first, artist: "CORTIS" }], [{ ...first, artist: "CORTIS" }], new Set()).unchanged, 1);
});
