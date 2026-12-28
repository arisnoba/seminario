import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { adminMode } from "./admin-policy";
import { isSignedInAdmin } from "./auth";

/** For admin pages. Returns whether a login is in use. */
export async function requireAdmin() {
  // Decided for each request, not once at build time.
  await connection();
  const mode = adminMode(process.env);
  if (mode === "closed") notFound();
  if (mode === "open") return false;
  if (!(await isSignedInAdmin(await headers()))) redirect("/admin/login");
  return true;
}
