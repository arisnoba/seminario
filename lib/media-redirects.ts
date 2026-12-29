/**
 * Sends videos to the bucket's public address, so they skip the server and are cached near the visitor.
 * Photos stay on `/media/`, where Next resizes them. The bucket's CORS rule must allow GET,
 * because the page transition reads the video's frame.
 * `?direct=1` (Next ignores an empty value) stays on the server: the admin reads parts of a video, and needs headers the bucket does not share.
 */
export function mediaRedirects(env: Record<string, string | undefined>) {
  const base = env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (env.MEDIA_STORAGE !== "r2" || !base) return [];
  return [{ source: "/media/:file([\\w-]+\\.mp4)", destination: `${base}/:file`, missing: [{ type: "query" as const, key: "direct" }], permanent: false }];
}
