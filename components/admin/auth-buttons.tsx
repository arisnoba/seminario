"use client";

import { createAuthClient } from "better-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const auth = createAuthClient();

export function SignInButton() {
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    const { error } = await auth.signIn.social({
      provider: "google",
      callbackURL: "/admin",
      errorCallbackURL: "/admin/login",
    });
    // On success the browser is already leaving for Google.
    if (!error) return;
    setBusy(false);
    toast.error("로그인을 시작하지 못했어요. 다시 시도해주세요.");
  }

  return (
    <Button className="h-11" onClick={signIn} disabled={busy}>
      Google로 로그인
    </Button>
  );
}

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    const { error } = await auth.signOut();
    if (error) toast.error("로그아웃하지 못했어요. 다시 시도해주세요.");
    else router.replace("/admin/login");
  }

  return (
    <Button variant="ghost" className="h-11" onClick={signOut}>
      로그아웃
    </Button>
  );
}
