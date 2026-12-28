import { adminMode } from "@/lib/server/admin-policy";
import { isSignedInAdmin } from "@/lib/server/auth";
import { readContent } from "@/lib/server/content-store";
import { isLocalHost } from "@/lib/server/local-host";

export const dynamic = "force-dynamic";

/** Every visitor to a work page asks this, so someone without access gets an empty answer, not an error. */
export async function GET(request: Request) {
  const mode = adminMode(process.env);
  const allowed = mode === "open"
    ? isLocalHost(request.headers.get("host"))
    : mode === "login" && (await isSignedInAdmin(request.headers));
  const slug = new URL(request.url).searchParams.get("slug");
  const project = allowed ? (await readContent()).projects.find((item) => item.slug === slug) : undefined;
  return Response.json({ href: project ? `/admin/projects/${encodeURIComponent(project.id)}` : null });
}
