import assert from "node:assert/strict";
import { test } from "node:test";
import { PHOTO_AMOUNT, REST_STATE, stepPhotoStretch, stepStretch, STRETCH } from "./stretch.ts";

const FRAME = 1000 / 60;
const wall = { top: 0, height: 5000, viewport: 900 };

/** Scrolls by `perFrame` px for `frames` frames, returning every state on the way. */
function scroll(state, perFrame, frames, bounds = wall) {
  const states = [];
  for (let i = 0; i < frames; i++) {
    state = stepStretch(state, { now: state.time + FRAME, y: state.y + perFrame, ...bounds });
    states.push(state);
  }
  return states;
}

const start = { ...REST_STATE, y: 1000, time: 1000, movedAt: 1000 };

test("a fast scroll approaches the full stretch even though it retargets every frame", () => {
  const { scale } = scroll(start, STRETCH.fullSpeed, 40).at(-1);
  assert.ok(scale > 1 + STRETCH.amount * 0.9 && scale <= 1 + STRETCH.amount, String(scale));
});

test("a slow scroll stretches less than a fast one", () => {
  const slow = scroll(start, 8, 40).at(-1).scale;
  const fast = scroll(start, 40, 40).at(-1).scale;
  assert.ok(slow > 1 && slow < fast);
});

test("it settles back to rest after scrolling stops", () => {
  const moving = scroll(start, 50, 30).at(-1);
  const after = scroll(moving, 0, 90).at(-1);
  assert.equal(after.scale, 1);
  assert.equal(after.settled, true);
});

test("reversing direction does not make the wall jump", () => {
  const down = scroll(start, 50, 30);
  const up = scroll(down.at(-1), -50, 20);
  const all = [...down.slice(-1), ...up];
  // Screen position of a point in the wall, with the scroll itself removed.
  const drift = ({ scale, origin }) => (3000 - origin) * (scale - 1);
  for (let i = 1; i < all.length; i++) {
    assert.ok(Math.abs(drift(all[i]) - drift(all[i - 1])) < 80, `frame ${i}`);
  }
});

test("a visible end of the wall stays pinned", () => {
  assert.equal(scroll({ ...start, y: 4150 }, 50, 10).at(-1).origin, 5000);
  assert.equal(scroll({ ...start, y: -400 }, 5, 10).at(-1).origin, 0);
});

test("a screen that draws twice per scroll update stretches the same amount", () => {
  let state = start;
  for (let i = 1; i <= 80; i++) {
    state = stepStretch(state, { now: 1000 + (i * FRAME) / 2, y: 1000 + Math.floor(i / 2) * 20, ...wall });
  }
  const steady = scroll(start, 20, 40).at(-1).scale;
  assert.ok(Math.abs(state.scale - steady) < 0.005, `${state.scale} vs ${steady}`);
});

test("a photo always covers its frame, even while the direction flips", () => {
  let state = start;
  const seen = [];
  for (let i = 0; i < 60; i++) {
    state = stepPhotoStretch(state, { now: state.time + FRAME, y: state.y + (i < 30 ? 50 : -50) });
    seen.push(state);
  }
  assert.ok(seen[29].scale > 1 + PHOTO_AMOUNT * 0.9);
  assert.equal(seen[29].origin, 0);
  assert.ok(seen[59].origin > 0.95);
  for (const { scale, origin } of seen) assert.ok(scale >= 1 && origin >= 0 && origin <= 1);
  for (let i = 1; i < seen.length; i++) assert.ok(Math.abs(seen[i].origin - seen[i - 1].origin) < 0.2, `frame ${i}`);
});
