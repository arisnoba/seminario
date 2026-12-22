/** Scroll stretch: scroll speed becomes a vertical scale that eases back out at rest. */
export const STRETCH = {
  /** Extra height at full speed. */
  amount: 0.22,
  /** Scroll speed, in px per 1/60s, that reaches the full amount. */
  fullSpeed: 50,
  easeMs: 800,
  /** Time without movement before the wall is released. */
  restMs: 120,
  /** How quickly a sudden change of anchor is absorbed. */
  glideMs: 110,
} as const;

/** Extra height of a single photo inside its fixed frame, on touch screens. */
export const PHOTO_AMOUNT = 0.25;

const FRAME_MS = 1000 / 60;
const DIRECTION_DEADZONE = 0.03;
const SETTLED = 0.0005;

export type StretchState = {
  time: number;
  y: number;
  movedAt: number;
  direction: 1 | -1;
  from: number;
  to: number;
  easeStart: number;
  anchor: number | null;
  slip: number;
  scale: number;
  /** transform-origin from the top: px along a wall, 0 to 1 within a photo. */
  origin: number;
  settled: boolean;
};

export type StretchFrame = {
  now: number;
  /** Scroll position. */
  y: number;
  /** Unscaled document offset and height of the wall. */
  top: number;
  height: number;
  viewport: number;
};

export const REST_STATE: StretchState = {
  time: 0, y: 0, movedAt: 0, direction: 1,
  from: 1, to: 1, easeStart: 0,
  anchor: null, slip: 0, scale: 1, origin: 0, settled: true,
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/**
 * The wall is held at the screen edge it is leaving, so everything on screen reads as
 * one connected sheet. When an end of the wall is visible it is held there instead.
 */
function anchorFor({ y, top, height, viewport }: StretchFrame, direction: 1 | -1) {
  const screenTop = y - top;
  const screenBottom = screenTop + viewport;
  const startVisible = screenTop < 0;
  const endVisible = screenBottom > height;
  if (startVisible && !endVisible) return 0;
  if (endVisible && !startVisible) return height;
  return clamp(direction > 0 ? screenTop : screenBottom, 0, height);
}

/** Advances everything but the anchor. */
function stepScale(state: StretchState, { now, y }: Pick<StretchFrame, "now" | "y">, amount: number): StretchState {
  const elapsed = clamp(now - state.time, 4, 64);
  // Phones can report a scroll position less often than they draw, so speed is measured
  // from the last movement rather than the last frame.
  const sinceMoved = clamp(now - state.movedAt, 4, 64);
  const speed = clamp(((y - state.y) / sinceMoved) * (FRAME_MS / STRETCH.fullSpeed), -1, 1);
  const moving = speed !== 0;
  const movedAt = moving ? now : state.movedAt;
  const direction = Math.abs(speed) > DIRECTION_DEADZONE ? (speed > 0 ? 1 : -1) : state.direction;

  const releasing = !moving && state.to !== 1 && now - movedAt > STRETCH.restMs;
  const retarget = moving || releasing;
  const from = retarget ? state.scale : state.from;
  const to = moving ? 1 + Math.abs(speed) * amount : releasing ? 1 : state.to;
  // Starting from the previous frame keeps the ease advancing while it is retargeted every frame.
  const easeStart = retarget ? now - elapsed : state.easeStart;

  const progress = clamp((now - easeStart) / STRETCH.easeMs, 0, 1);
  const scale = to - (to - from) * (1 - progress) ** 5;
  const next = { ...state, time: now, y, movedAt, direction, from, to, easeStart };

  return !moving && to === 1 && Math.abs(scale - 1) < SETTLED
    ? { ...next, anchor: null, slip: 0, scale: 1, origin: 0, settled: true }
    : { ...next, scale, settled: false };
}

/** Holds the state at `anchor`, gliding out sudden changes so nothing jumps. */
function holdAt(state: StretchState, next: StretchState, anchor: number, isJump: (distance: number) => boolean): StretchState {
  const distance = state.anchor === null ? 0 : anchor - state.anchor;
  const elapsed = clamp(next.time - state.time, 4, 64);
  const slip = (state.slip - (isJump(distance) ? distance : 0)) * Math.exp(-elapsed / STRETCH.glideMs);
  return { ...next, anchor, slip, origin: anchor + slip };
}

/** The whole wall stretches as one sheet. */
export function stepStretch(state: StretchState, frame: StretchFrame): StretchState {
  const next = stepScale(state, frame, STRETCH.amount);
  if (next.settled) return next;
  const scrolled = Math.abs(frame.y - state.y);
  return holdAt(state, next, anchorFor(frame, next.direction), (distance) => Math.abs(distance) > scrolled + 4);
}

/** Each photo stretches inside its own frame, held at its top going down and its bottom going up. */
export function stepPhotoStretch(state: StretchState, frame: Pick<StretchFrame, "now" | "y">): StretchState {
  const next = stepScale(state, frame, PHOTO_AMOUNT);
  if (next.settled) return next;
  return holdAt(state, next, next.direction > 0 ? 0 : 1, (distance) => distance !== 0);
}
