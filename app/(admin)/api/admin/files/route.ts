import type { ReadableStream } from "node:stream/web";
import { adminRoute } from "@/lib/server/admin-access";
import { storeFile } from "@/lib/server/content-store";

export const POST = adminRoute(async (request) => {
  const src = await storeFile(request.headers.get("content-type"), request.body as ReadableStream | null);
  return Response.json({ src }, { status: 201 });
});
