import { REST_STATE, stepPhotoStretch, stepStretch, type StretchState } from "./stretch";

type Step = (state: StretchState, now: number, y: number) => StretchState;

/** Steps the stretch on every frame from the first scroll until it has settled. */
function followScroll(step: Step, paint: (state: StretchState) => void) {
  let state: StretchState = REST_STATE;
  let frame = 0;

  function tick(now: number) {
    state = step(state, now, window.scrollY);
    paint(state);
    frame = state.settled ? 0 : requestAnimationFrame(tick);
  }

  function onScroll() {
    if (frame) return;
    // Start from here, so a restored scroll position doesn't count as speed. The target sits
    // a hair above rest so the loop waits for the next frame's movement instead of settling.
    const now = performance.now();
    state = { ...REST_STATE, y: window.scrollY, time: now, movedAt: now, to: 1 + Number.EPSILON };
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", onScroll);
    paint(REST_STATE);
  };
}

function apply(element: HTMLElement, { settled, scale: full }: StretchState, origin: string, strength = 1) {
  // Never exactly 1, which Safari draws a pixel to the side (cover-gallery.module.css).
  const scale = Math.max(1 + (full - 1) * strength, 1.00001);
  element.style.transformOrigin = settled ? "" : `50% ${origin}`;
  element.style.transform = settled ? "" : `scaleY(${scale.toFixed(5)})`;
}

/** Stretches `wall` as one sheet. Its parent should clip vertical overflow. */
function stretchWall(wall: HTMLElement, strength: number) {
  let top = 0;
  let height = 0;

  function measure() {
    // offset* ignores transforms, so this stays correct while the wall is stretched.
    top = 0;
    for (let node: HTMLElement | null = wall; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
    height = wall.offsetHeight;
  }

  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(wall);
  resize.observe(document.body);
  const stop = followScroll(
    (state, now, y) => stepStretch(state, { now, y, top, height, viewport: window.innerHeight }),
    (state) => apply(wall, state, `${state.origin.toFixed(1)}px`, strength),
  );
  return () => {
    resize.disconnect();
    stop();
  };
}

/** Stretches each photo inside its frame, which stays put and clips it. */
function stretchPhotos(root: HTMLElement, strength: number) {
  // A moving cover lies over its still, so both stretch.
  const near = new Set<HTMLElement>();
  const view = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      for (const photo of target.querySelectorAll<HTMLElement>("img, video")) {
        if (isIntersecting) near.add(photo);
        else if (near.delete(photo)) apply(photo, REST_STATE, "");
      }
    }
  }, { rootMargin: "25% 0px" });
  // The frame's parent, because a frame waiting to be revealed has no visible area.
  for (const frame of root.querySelectorAll("[data-photo]")) if (frame.parentElement) view.observe(frame.parentElement);

  const stop = followScroll(
    (state, now, y) => stepPhotoStretch(state, { now, y }),
    (state) => near.forEach((photo) => apply(photo, state, `${(state.origin * 100).toFixed(2)}%`, strength)),
  );
  return () => {
    view.disconnect();
    stop();
  };
}

/**
 * Stretches photos with scroll speed. A finger holds the page directly, so moving the whole
 * wall under it feels loose; touch screens keep the layout still and stretch only the photos.
 */
export function attachStretch(wall: HTMLElement, strength: number) {
  return window.matchMedia("(pointer: coarse)").matches ? stretchPhotos(wall, strength) : stretchWall(wall, strength);
}
