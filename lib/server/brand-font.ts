import { readFile } from "node:fs/promises";
import path from "node:path";

const FILE = "node_modules/@fontsource/oranienbaum/files/oranienbaum-latin-400-normal.woff";

/** The wordmark's typeface, for images drawn on the server. */
export const brandFont = async () => [{ name: "Oranienbaum", data: await readFile(path.join(process.cwd(), FILE)) }];
