type Env = Record<string, string | undefined>;

const LOGIN_SETTINGS = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "BETTER_AUTH_SECRET", "BETTER_AUTH_URL"];

const adminEmails = (env: Env) =>
  (env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);

/**
 * open: the development server, reachable by this computer and its network, without a login.
 * login: Google sign-in, for `ADMIN_EMAILS` only.
 * closed: a login is needed but not fully set up.
 */
export function adminMode(env: Env): "open" | "login" | "closed" {
  if (env.NODE_ENV === "development" && env.ADMIN_LOGIN !== "on") return "open";
  return LOGIN_SETTINGS.every((name) => env[name]) && adminEmails(env).length ? "login" : "closed";
}

export const isAdmin = (user: { email: string; emailVerified: boolean } | null | undefined, env: Env) =>
  Boolean(user?.emailVerified) && adminEmails(env).includes(user!.email.toLowerCase());
