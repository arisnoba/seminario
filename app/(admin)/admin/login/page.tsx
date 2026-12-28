import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { SignInButton } from "@/components/admin/auth-buttons";
import { adminMode } from "@/lib/server/admin-policy";
import { isSignedInAdmin } from "@/lib/server/auth";

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  await connection();
  const mode = adminMode(process.env);
  if (mode === "closed") notFound();
  if (mode === "open" || (await isSignedInAdmin(await headers()))) redirect("/admin");
  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-xl font-semibold">SEMINARIO 관리자</h1>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          로그인하지 못했어요. 허용된 Google 계정인지 확인하고 다시 시도해주세요.
        </p>
      )}
      <SignInButton />
    </main>
  );
}
