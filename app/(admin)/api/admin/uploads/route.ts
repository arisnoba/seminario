import { adminRoute, readJson } from "@/lib/server/admin-access";
import { createUpload } from "@/lib/server/content-store";

/** Lets the browser send a file past the server, whose request bodies are limited when deployed. */
export const POST = adminRoute(async (request) => {
  const { type, size } = Object(await readJson(request));
  return Response.json({ upload: await createUpload(String(type), Number(size)) });
});
