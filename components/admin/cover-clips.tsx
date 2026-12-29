"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { coversWithoutClip } from "@/lib/admin/cover-clips";
import { makeClip } from "@/lib/admin/make-clip";
import { repository } from "@/lib/admin/repository";
import type { AdminProject } from "@/lib/admin/types";

/** Offers to make the home page's short clip for covers that lack one: older videos, or a phone that could not encode. */
export function CoverClips({ projects, onDone }: { projects: AdminProject[]; onDone: () => Promise<void> }) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const waiting = coversWithoutClip(projects);
  if (!progress && waiting.length === 0) return null;

  async function makeAll() {
    const sources = [...new Set(waiting.map(({ media: [cover] }) => cover.src))];
    let failed = 0;
    // One at a time: phones have few video encoders. Each is saved at once, so stopping halfway loses nothing.
    for (const [done, src] of sources.entries()) {
      setProgress({ done, total: sources.length });
      try {
        await repository.setClip(src, await repository.putFile(await makeClip(src)));
      } catch (error) {
        failed += 1;
        console.error("Clip failed", src, error);
      }
    }
    await onDone();
    setProgress(null);
    if (failed) toast.error(`${failed}개는 만들지 못했어요. 다시 시도하거나 다른 기기에서 해주세요.`);
    else toast.success("홈 영상을 모두 가볍게 만들었어요.");
  }

  return (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-muted py-2 pr-2 pl-4 text-sm">
      <span role="status">
        {progress
          ? `홈 영상 만드는 중 ${progress.done + 1}/${progress.total}. 화면을 켜 두세요.`
          : `홈에서 원본 그대로 재생되는 영상이 ${waiting.length}개 있어요.`}
      </span>
      <Button className="h-11" disabled={progress !== null} onClick={() => void makeAll()}>
        {progress ? "만드는 중…" : "가볍게 만들기"}
      </Button>
    </div>
  );
}
