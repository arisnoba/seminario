export type Box = { left: number; top: number; right: number; bottom: number };
/** A photo's relative luminance (0 to 1, linear), row by row on a coarse grid. */
export type Tones = { columns: number; rows: number; luminance: number[] };
export type Ink = "dark" | "light";

const PAPER = 1;
const DARK_INK = 0.0056; // --ink, #111

function overlap(a: Box, b: Box) {
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return width > 0 && height > 0 ? width * height : 0;
}

/** Average luminance behind `text`: the photos where they cover it, white paper elsewhere. */
export function luminanceUnder(text: Box, photos: { box: Box; tones: Tones }[]) {
  const area = (text.right - text.left) * (text.bottom - text.top);
  if (area <= 0) return PAPER;
  let sum = 0;
  let covered = 0;
  for (const { box, tones } of photos) {
    if (!overlap(text, box)) continue;
    const width = (box.right - box.left) / tones.columns;
    const height = (box.bottom - box.top) / tones.rows;
    tones.luminance.forEach((luminance, index) => {
      const left = box.left + (index % tones.columns) * width;
      const top = box.top + Math.floor(index / tones.columns) * height;
      const share = overlap(text, { left, top, right: left + width, bottom: top + height });
      sum += luminance * share;
      covered += share;
    });
  }
  return (sum + PAPER * Math.max(0, area - covered)) / area;
}

/** Whichever ink has the higher WCAG contrast on this luminance. */
export function inkFor(luminance: number): Ink {
  const onLight = (luminance + 0.05) / (DARK_INK + 0.05);
  const onDark = 1.05 / (luminance + 0.05);
  return onDark > onLight ? "light" : "dark";
}
