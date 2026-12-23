"use client";

import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, Image as ImageIcon, Video, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { headlineOf, stillOf } from "@/lib/admin/project-rules";
import type { AdminProject } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { Still } from "./still";

type Props = {
  project: AdminProject;
  href: string;
  draft: boolean;
  /** Position in the list. Left out when the row cannot be reordered. */
  index?: number;
  onHomeChange?: (home: boolean) => void;
};

export function ProjectRow({ project, href, draft, index, onHomeChange }: Props) {
  const { ref, handleRef, isDragging } = useSortable({
    id: project.id,
    index: index ?? 0,
    disabled: index === undefined,
  });
  const cover = project.media[0];
  const photos = project.media.filter(({ kind }) => kind === "image").length;
  const headline = headlineOf(project);
  const name = [headline, project.title].filter(Boolean).join(" — ") || "이름 없는 프로젝트";

  return (
    <li ref={ref} className={cn("flex items-center bg-background", isDragging && "relative z-10 rounded-lg shadow-lg")}>
      {index !== undefined && (
        <button
          ref={handleRef}
          type="button"
          aria-label={`${name} 순서 바꾸기`}
          className="-ml-3 flex h-16 w-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <GripVertical className="size-5" aria-hidden="true" />
        </button>
      )}
      <Link href={href} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <Still src={cover ? stillOf(cover) : null} focus={cover?.focus} className="h-16 w-13 shrink-0 rounded-md" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{headline || project.title || "이름 없는 프로젝트"}</span>
          {headline && (project.title || project.artist) && <span className="block truncate text-sm text-muted-foreground">{project.title || "제목 없음"}</span>}
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            {project.year}
            <MediaCount icon={ImageIcon} label="사진" count={photos} />
            <MediaCount icon={Video} label="영상" count={project.media.length - photos} />
            {draft && <Badge variant="secondary">작성 중</Badge>}
            {project.visibility === "hidden" && <Badge variant="outline">비공개</Badge>}
          </span>
        </span>
      </Link>
      {onHomeChange && (
        <label className="flex h-16 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 pl-4 text-xs text-muted-foreground">
          <Switch
            checked={project.visibility === "home"}
            onCheckedChange={onHomeChange}
            aria-label={`${name} 메인에 노출`}
          />
          <span aria-hidden="true">메인</span>
        </label>
      )}
    </li>
  );
}

/** Left out at zero, so a video icon always means there is a video. */
function MediaCount({ icon: Icon, label, count }: { icon: LucideIcon; label: string; count: number }) {
  if (count === 0) return null;
  return (
    <span className="flex items-center gap-0.5 tabular-nums">
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      {count}
    </span>
  );
}
