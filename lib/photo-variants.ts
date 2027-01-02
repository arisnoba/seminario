/**
 * Smaller WebP copies of an uploaded photo, named after it: `a.jpg` has `a-640.webp`.
 * The server makes each one the first time it is asked for, so uploads need no extra step.
 */
const VARIANT_WIDTHS = [640, 1280];
/** Uploads are shrunk to fit this, so no stored photo is wider. */
const MAX_WIDTH = 2560;
const STORED_PHOTO = /^\/media\/[\w-]+\.jpg$/;
const VARIANT_NAME = /^([\w-]+)-(\d+)\.webp$/;

export type Variant = { original: string; width: number };

const variantName = (name: string, width: number) => name.replace(/\.jpg$/, `-${width}.webp`);

export function parseVariant(name: string): Variant | null {
  const [, stem, size] = VARIANT_NAME.exec(name) ?? [];
  const width = VARIANT_WIDTHS.find((offered) => String(offered) === size);
  return width ? { original: `${stem}.jpg`, width } : null;
}

export const variantNames = (name: string) => (name.endsWith(".jpg") ? VARIANT_WIDTHS.map((width) => variantName(name, width)) : []);

/** What an `<img>` is offered. Photos that ship with the site have no copies. */
export function photoSources({ src, width = MAX_WIDTH }: { src: string; width?: number }) {
  const smaller = STORED_PHOTO.test(src) ? VARIANT_WIDTHS.filter((size) => size < width) : [];
  const srcSet = smaller.length ? [...smaller.map((size) => `${variantName(src, size)} ${size}w`), `${src} ${width}w`].join(", ") : undefined;
  return { src, srcSet };
}
