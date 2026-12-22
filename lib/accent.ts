import { inkFor, type Ink } from "./ink.ts";

/** The colour that stands out in a photo, for the background of its row in the Archive. */
export type Accent = { background: string; ink: Ink };

type Rgb = readonly [number, number, number];

const BIN_DEGREES = 20;
const BINS = 360 / BIN_DEGREES;
/** OKLCH chroma under which a pixel counts as grey. */
const GREY = 0.04;
/** Colour covering less of the photo than this is not worth naming. */
const MIN_SHARE = 0.015;
/** Nearly every photo has a face in it, so skin only wins when little else has colour. */
const SKIN_WEIGHT = 0.2;
const MIN_CONTRAST = 4.5;
/** Luminance of --ink (#111) and --paper. */
const DARK = 0.0056;
const LIGHT = 1;

const linear = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

function toOklch([red, green, blue]: Rgb) {
  const [r, g, b] = [linear(red), linear(green), linear(blue)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { lightness, chroma: Math.hypot(x, y), hue: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
}

const isSkin = ({ lightness, chroma, hue }: ReturnType<typeof toOklch>) =>
  hue > 25 && hue < 85 && chroma < 0.14 && lightness > 0.3 && lightness < 0.95;

const luminance = ([r, g, b]: Rgb) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** Picks the ink that reads best, moving a mid-tone away from it until the text is legible. */
function withInk(color: Rgb): Accent {
  const ink = inkFor(luminance(color));
  const [target, away] = ink === "dark" ? [DARK, 255] : [LIGHT, 0];
  let shade = color;
  while (contrast(luminance(shade), target) < MIN_CONTRAST) {
    const [r, g, b] = shade;
    shade = [r + (away - r) * 0.05, g + (away - g) * 0.05, b + (away - b) * 0.05];
  }
  return { background: `rgb(${shade.map(Math.round).join(" ")})`, ink };
}

/** `data` is RGBA, as canvas gives it. Null for a photo without colour. */
export function accentOf(data: ArrayLike<number>): Accent | null {
  const total = data.length / 4;
  const colored = Array.from({ length: total }, (_, index) => {
    const rgb: Rgb = [data[index * 4], data[index * 4 + 1], data[index * 4 + 2]];
    const color = toOklch(rgb);
    return { rgb, chroma: color.chroma, bin: Math.floor(color.hue / BIN_DEGREES) % BINS, weight: color.chroma * (isSkin(color) ? SKIN_WEIGHT : 1) };
  }).filter(({ chroma }) => chroma >= GREY);

  // A hue spreads over its neighbours, so each bin is judged together with them.
  const near = (bin: number) => colored.filter((pixel) => Math.min((pixel.bin - bin + BINS) % BINS, (bin - pixel.bin + BINS) % BINS) <= 1);
  const groups = Array.from({ length: BINS }, (_, bin) => near(bin)).filter((group) => group.length / total >= MIN_SHARE);
  if (groups.length === 0) return null;
  const score = (group: typeof colored) => group.reduce((sum, { weight }) => sum + weight, 0);
  const best = groups.reduce((a, b) => (score(b) > score(a) ? b : a));

  // Leaning on the vivid pixels keeps shadows and haze from muddying the colour.
  const pull = best.map(({ weight, chroma }) => weight * chroma ** 2);
  const sum = pull.reduce((a, b) => a + b, 0);
  const mean = (channel: 0 | 1 | 2) => best.reduce((all, { rgb }, index) => all + rgb[channel] * pull[index], 0) / sum;
  return withInk([mean(0), mean(1), mean(2)]);
}
