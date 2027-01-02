import sharp from "sharp";
import type { Variant } from "../photo-variants";

const WEBP_QUALITY = 80;

export type VariantStore = {
  read(name: string): Promise<Buffer | null>;
  write(name: string, body: Buffer): Promise<void>;
};

/** The copy called `name`, made from its original and kept if it is not there yet. Null without an original. */
export async function readVariant(name: string, { original, width }: Variant, store: VariantStore): Promise<Buffer | null> {
  const kept = await store.read(name);
  if (kept) return kept;
  const source = await store.read(original);
  if (!source) return null;
  const body = await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: WEBP_QUALITY }).toBuffer();
  // The visitor gets the photo even if it cannot be kept; the next request tries again.
  await store.write(name, body).catch((error) => console.error("A photo copy was not kept", name, error));
  return body;
}
