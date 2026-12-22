import { ContentError } from "./content-store";
import { isLocalHost } from "./local-host";

/** There is no login yet, so the admin exists only on the development server. */
export const adminEnabled = process.env.NODE_ENV === "development";

type Handler<Context> = (request: Request, context: Context) => Promise<Response>;

/** Wraps an admin route: access, cross-site requests, and errors. */
export function adminRoute<Context>(handler: Handler<Context>): Handler<Context> {
  return async (request, context) => {
    if (!adminEnabled) return new Response(null, { status: 404 });
    // Reads too: they return unpublished work.
    if (!isLocalHost(request.headers.get("host"))) return problem(403, "허용되지 않은 주소예요.");
    if (request.method !== "GET" && !isSameOrigin(request)) return problem(403, "허용되지 않은 요청이에요.");
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof ContentError) return problem(error.status, error.message);
      console.error(`${request.method} ${request.url} failed`, error);
      return problem(500, "서버에서 처리하지 못했어요. 다시 시도해주세요.");
    }
  };
}

const problem = (status: number, message: string) => Response.json({ error: message }, { status });

/** Browsers send Origin with every write, so another site cannot post on the owner's behalf. */
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ContentError(400, "요청 형식이 올바르지 않아요.");
  }
}
