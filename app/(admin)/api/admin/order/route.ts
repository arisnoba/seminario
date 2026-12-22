import { isId } from "@/lib/admin/parse-project";
import { adminRoute, readJson } from "@/lib/server/admin-access";
import { ContentError, reorderProjects } from "@/lib/server/content-store";

export const PUT = adminRoute(async (request) => {
  const ids = await readJson(request);
  if (!Array.isArray(ids) || !ids.every(isId)) throw new ContentError(400, "순서 형식이 올바르지 않아요.");
  await reorderProjects(ids);
  return new Response(null, { status: 204 });
});
