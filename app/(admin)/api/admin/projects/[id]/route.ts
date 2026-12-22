import { isVisibility, parseProject } from "@/lib/admin/parse-project";
import { adminRoute, readJson } from "@/lib/server/admin-access";
import { ContentError, removeProject, saveProject, setVisibility } from "@/lib/server/content-store";

type Context = RouteContext<"/api/admin/projects/[id]">;

export const PUT = adminRoute(async (request, { params }: Context) => {
  const project = parseProject(await readJson(request));
  if (!project || project.id !== (await params).id) throw new ContentError(400, "프로젝트 형식이 올바르지 않아요.");
  await saveProject(project);
  return new Response(null, { status: 204 });
});

export const PATCH = adminRoute(async (request, { params }: Context) => {
  const body = await readJson(request);
  const visibility = (body as { visibility?: unknown } | null)?.visibility;
  if (!isVisibility(visibility)) throw new ContentError(400, "노출 위치가 올바르지 않아요.");
  await setVisibility((await params).id, visibility);
  return new Response(null, { status: 204 });
});

export const DELETE = adminRoute(async (_request, { params }: Context) => {
  await removeProject((await params).id);
  return new Response(null, { status: 204 });
});
