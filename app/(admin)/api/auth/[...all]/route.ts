import { adminMode } from "@/lib/server/admin-policy";
import { getAuth } from "@/lib/server/auth";

/** Google sign-in, sign-out, and the session. */
async function handle(request: Request) {
  if (adminMode(process.env) !== "login") return new Response(null, { status: 404 });
  return getAuth().handler(request);
}

export { handle as GET, handle as POST };
