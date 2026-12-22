import { adminRoute } from "@/lib/server/admin-access";
import { readContent } from "@/lib/server/content-store";

export const dynamic = "force-dynamic";

export const GET = adminRoute(async () => Response.json(await readContent()));
