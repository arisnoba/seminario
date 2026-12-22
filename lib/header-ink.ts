import { inkFor, luminanceUnder, type Box, type Tones } from "./ink";
import { STRETCH } from "./stretch";

const COLUMNS = 16;
const ROWS = 20;
/** How far above and below its middle a menu item is judged: the text plus the blur's reach. */
const REACH = 14;
/** Photos keep moving after the last scroll event, while the stretch lets go. */
const SETTLE_MS = STRETCH.restMs + STRETCH.easeMs + 100;

const linear = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

/** Reads the photo as it is cropped on screen (object-fit: cover) onto the coarse grid. */
function readTones(image: HTMLImageElement): Tones | null {
  const canvas = document.createElement("canvas");
  canvas.width = COLUMNS;
  canvas.height = ROWS;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  const scale = Math.max(image.clientWidth / image.naturalWidth, image.clientHeight / image.naturalHeight);
  const width = image.clientWidth / scale;
  const height = image.clientHeight / scale;
  const [x = 50, y = 50] = getComputedStyle(image).objectPosition.split(" ").map(parseFloat);
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    (image.naturalWidth - width) * (x / 100), (image.naturalHeight - height) * (y / 100), width, height,
    0, 0, COLUMNS, ROWS,
  );
  const { data } = context.getImageData(0, 0, COLUMNS, ROWS);
  const luminance = Array.from({ length: COLUMNS * ROWS }, (_, cell) =>
    0.2126 * linear(data[cell * 4]) + 0.7152 * linear(data[cell * 4 + 1]) + 0.0722 * linear(data[cell * 4 + 2]));
  return { columns: COLUMNS, rows: ROWS, luminance };
}

/** The part of the photo on show: one still waiting to open (photo-reveal.ts) is clipped away. */
function visibleShare(image: HTMLImageElement) {
  const reveal = image.closest("[data-reveal]");
  const hidden = reveal && getComputedStyle(reveal).clipPath.match(/([\d.]+)%/);
  return hidden ? 1 - Number(hidden[1]) / 100 : 1;
}

/** Sets `data-ink` on each `[data-ink]` menu item to suit the photo passing behind it. */
export function attachHeaderInk() {
  const items = [...document.querySelectorAll<HTMLElement>("[data-ink]")];
  const images = [...document.querySelectorAll<HTMLImageElement>("[data-photo] img")];
  if (images.length === 0) return () => {};
  let tones = new WeakMap<HTMLImageElement, Tones>();
  let frame = 0;
  let settled = 0;

  function tonesOf(image: HTMLImageElement) {
    const known = tones.get(image);
    if (known || !image.complete || !image.naturalWidth) return known;
    const read = readTones(image);
    if (read) tones.set(image, read);
    return read;
  }

  function update() {
    frame = performance.now() < settled ? requestAnimationFrame(update) : 0;
    const texts = items.map((item): Box => {
      const { left, right, top, bottom } = item.getBoundingClientRect();
      const middle = (top + bottom) / 2;
      return { left, right, top: middle - REACH, bottom: middle + REACH };
    });
    const lowest = Math.max(...texts.map((text) => text.bottom));
    const behind = images.flatMap((image) => {
      const box = image.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= lowest) return [];
      const shown = visibleShare(image);
      const read = shown > 0 ? tonesOf(image) : null;
      if (!read) return [];
      // Photos open downward, so a half-open one shows its upper rows.
      const rows = Math.ceil(read.rows * shown);
      const bottom = box.top + (box.height * rows) / read.rows;
      const luminance = read.luminance.slice(0, rows * read.columns);
      return [{ box: { left: box.left, right: box.right, top: box.top, bottom }, tones: { ...read, rows, luminance } }];
    });
    const inks = texts.map((text) => inkFor(luminanceUnder(text, behind)));
    items.forEach((item, index) => { item.dataset.ink = inks[index]; });
  }

  const request = () => {
    settled = performance.now() + SETTLE_MS;
    frame ||= requestAnimationFrame(update);
  };
  const opened = (event: TransitionEvent) => { if (event.propertyName === "clip-path") request(); };
  // A new width can change the crop, or swap in the mobile photo.
  const resized = () => { tones = new WeakMap(); request(); };

  request();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", resized);
  // Load events don't bubble, but they can be captured.
  document.addEventListener("load", request, true);
  document.addEventListener("transitionend", opened);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", resized);
    document.removeEventListener("load", request, true);
    document.removeEventListener("transitionend", opened);
  };
}
