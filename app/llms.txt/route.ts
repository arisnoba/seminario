import { llmsText } from "@/lib/seo";
import { getPublicProjects } from "@/lib/server/public-content";

export async function GET() {
  return new Response(llmsText(await getPublicProjects()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
