import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { isAdmin } from "./admin-policy";

// No database: the session is an encrypted cookie.
function create() {
  return betterAuth({
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        prompt: "select_account",
      },
    },
    // Turns other accounts away at sign-in. Every request is checked again in `isSignedInAdmin`.
    databaseHooks: {
      user: { create: { before: async (user) => (isAdmin(user, process.env) ? undefined : false) } },
    },
    onAPIError: { errorURL: "/admin/login" },
    plugins: [nextCookies()],
  });
}

let auth: ReturnType<typeof create> | undefined;
/** Created on first use, so a build without the settings does not fail. */
export const getAuth = () => (auth ??= create());

export async function isSignedInAdmin(headers: Headers) {
  const session = await getAuth().api.getSession({ headers });
  return isAdmin(session?.user, process.env);
}
