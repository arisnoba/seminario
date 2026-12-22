import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { parseRange } from "@/lib/server/byte-range";
import { findFile } from "@/lib/server/content-store";

/** Uploaded files. Safari plays a video only from a server that answers range requests. */
export async function GET(request: Request, { params }: RouteContext<"/media/[name]">) {
  const found = await findFile((await params).name);
  if (!found) return new Response(null, { status: 404 });

  const { file, size, type } = found;
  const range = parseRange(request.headers.get("range"), size);
  if (range === "unsatisfiable") {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }

  const { start, end } = range ?? { start: 0, end: size - 1 };
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    // Names are random and files never change.
    "Cache-Control": "public, max-age=31536000, immutable",
    "Content-Length": String(end - start + 1),
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
  });
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const body = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream<Uint8Array>;
  return new Response(body, { status: range ? 206 : 200, headers });
}
