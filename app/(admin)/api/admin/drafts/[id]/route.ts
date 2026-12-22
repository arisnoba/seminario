import { parseProject } from "@/lib/admin/parse-project";
import { adminRoute, readJson } from "@/lib/server/admin-access";
import { ContentError, removeDraft, saveDraft } from "@/lib/server/content-store";

type Context = RouteContext<"/api/admin/drafts/[id]">;

export const PUT = adminRoute(async (request, { params }: Context) => {
  const draft = parseProject(await readJson(request));
  if (!draft || draft.id !== (await params).id) throw new ContentError(400, "프로젝트 형식이 올바르지 않아요.");
  await saveDraft(draft);
  return new Response(null, { status: 204 });
});

export const DELETE = adminRoute(async (_request, { params }: Context) => {
  await removeDraft((await params).id);
  return new Response(null, { status: 204 });
});
