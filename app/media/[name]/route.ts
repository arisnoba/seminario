import { openFile } from "@/lib/server/content-store";

/** Uploaded files. Safari plays a video only from a server that answers range requests. */
export async function GET(request: Request, { params }: RouteContext<"/media/[name]">) {
  return openFile((await params).name, request.headers.get("range"));
}
