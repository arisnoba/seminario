"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { findBrowserContent, importBrowserContent, type BrowserContent } from "@/lib/admin/browser-import";

/** Offers to move projects made before the admin was connected to the site. */
export function BrowserImport({ onImported }: { onImported: () => Promise<void> }) {
  const [content, setContent] = useState<BrowserContent | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    findBrowserContent().then(setContent, (error) => console.error("Browser content was not read", error));
  }, []);

  if (!content) return null;

  async function move(found: BrowserContent) {
    setBusy(true);
    try {
      await importBrowserContent(found);
      setContent(null);
      await onImported();
      toast.success("가져왔어요.");
    } catch (error) {
      console.error("Import failed", error);
      toast.error("다 가져오지 못했어요. 이 브라우저의 내용은 남아 있으니 다시 시도해주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-muted py-2 pr-2 pl-4 text-sm">
      이 브라우저에만 저장된 변경 내용이 있어요.
      <Button className="h-11" disabled={busy} onClick={() => void move(content)}>{busy ? "가져오는 중…" : "가져오기"}</Button>
    </div>
  );
}
