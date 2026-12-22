"use client";

import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical } from "lucide-react";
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
