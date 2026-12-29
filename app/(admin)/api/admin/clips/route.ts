import { isStoredVideo } from "@/lib/admin/parse-project";
import { adminRoute, readJson } from "@/lib/server/admin-access";
import { ContentError, setClip } from "@/lib/server/content-store";

/** Gives a stored video the clip the home page plays, leaving unsaved drafts open. */
export const PUT = adminRoute(async (request) => {
  const { src, clip } = Object(await readJson(request));
  if (!isStoredVideo(src) || !isStoredVideo(clip)) throw new ContentError(400, "영상 주소가 올바르지 않아요.");
  await setClip(src, clip);
  return new Response(null, { status: 204 });
});
