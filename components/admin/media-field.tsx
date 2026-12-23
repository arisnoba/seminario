"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, ImagePlus, LoaderCircle, Play } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ACCEPTED_FILES, importFile, MediaError } from "@/lib/admin/media-files";
import { moveItem, stillOf } from "@/lib/admin/project-rules";
import { RepositoryError } from "@/lib/admin/repository";
import type { MediaItem } from "@/lib/admin/types";
import { pairMedia, togglePair } from "@/lib/media-pairs";
import { cn } from "@/lib/utils";
import { errorId } from "./form-field";
import { MediaSheet } from "./media-sheet";
import { Still } from "./still";

type Props = {
  media: MediaItem[];
  hint: string;
  error?: string;
  pending: number;
  onPendingChange: (change: (count: number) => number) => void;
  onChange: (change: (media: MediaItem[]) => MediaItem[]) => void;
};

export function MediaField({ media, hint, error, pending, onPendingChange, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const pairs = pairMedia(media).filter((row) => row.length > 1);
  const sideOf = (item: MediaItem) => {
    const pair = pairs.find((row) => row.includes(item));
    return pair && (pair[0] === item ? "left" : "right");
  };

  async function addFiles(files: File[]) {
    onPendingChange((count) => count + files.length);
    // One at a time: decoding several full-size photos at once can exhaust a phone's memory.
    for (const file of files) {
      try {
        const item = await importFile(file);
        onChange((items) => [...items, item]);
      } catch (problem) {
        const explained = problem instanceof MediaError || problem instanceof RepositoryError;
        if (!explained) console.error("Import failed", problem);
        toast.error(explained ? problem.message : `${file.name}: 올리지 못했어요. 다시 시도해주세요.`);
      } finally {
        onPendingChange((count) => count - 1);
      }
    }
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-medium">사진과 영상</h2>
        <p className="text-sm text-muted-foreground">{hint}</p>
        <p className="text-sm text-muted-foreground">사진의 2열 버튼을 누르면 상세페이지에서 다음 장과 나란히 보여요.</p>
      </div>

      <DragDropProvider
        onDragEnd={(event) => {
          const { source } = event.operation;
          if (event.canceled || !isSortable(source)) return;
          const { initialIndex, index } = source;
          if (initialIndex !== index) onChange((items) => moveItem(items, initialIndex, index));
        }}
      >
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {media.map((item, index) => (
            <MediaTile
              key={item.id}
              item={item}
              index={index}
              last={index === media.length - 1}
              side={sideOf(item)}
              onOpen={() => setOpenId(item.id)}
              onTogglePair={() => onChange((items) => items.map((other) => (other.id === item.id ? togglePair(other) : other)))}
            />
          ))}
          {Array.from({ length: pending }, (_, index) => (
            <li key={`pending-${index}`} className="flex aspect-4/5 items-center justify-center rounded-lg bg-muted">
              <LoaderCircle className="size-5 animate-spin text-muted-foreground" aria-label="처리 중" />
            </li>
          ))}
          <li>
            <button
              id="media"
              type="button"
              onClick={() => input.current?.click()}
              aria-describedby={error ? errorId("media") : undefined}
              className={cn(
                "flex aspect-4/5 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                error && "border-destructive text-destructive",
              )}
            >
              <ImagePlus className="size-6" aria-hidden="true" />
              추가
            </button>
          </li>
        </ul>
      </DragDropProvider>

      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPTED_FILES}
        aria-label="사진과 영상 파일"
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Lets the same file be picked again after it was removed.
          event.target.value = "";
          void addFiles(files);
        }}
      />
      {error && <p id={errorId("media")} className="text-sm text-destructive">{error}</p>}

      <MediaSheet
        item={media.find(({ id }) => id === openId)}
        index={media.findIndex(({ id }) => id === openId)}
        count={media.length}
        onClose={() => setOpenId(null)}
        onChange={(change) => onChange((items) => items.map((item) => (item.id === openId ? { ...item, ...change } : item)))}
        onMove={(to) => onChange((items) => moveItem(items, items.findIndex(({ id }) => id === openId), to))}
        onRemove={() => {
          setOpenId(null);
          onChange((items) => items.filter(({ id }) => id !== openId));
        }}
      />
    </section>
  );
}

type TileProps = {
  item: MediaItem;
  index: number;
  last: boolean;
  /** Its place in a pair, if it is in one. */
  side: "left" | "right" | undefined;
  onOpen: () => void;
  onTogglePair: () => void;
};

function MediaTile({ item, index, last, side, onOpen, onTogglePair }: TileProps) {
  const { ref, handleRef, isDragging } = useSortable({ id: item.id, index });
  const label = `${index + 1}번째 ${item.kind === "video" ? "영상" : "사진"}`;
  return (
    <li ref={ref} className={cn("relative aspect-4/5 overflow-hidden rounded-lg", isDragging && "z-10 shadow-xl")}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${label} 편집`}
        className="size-full rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <Still src={stillOf(item)} focus={item.focus} className="size-full" />
      </button>
      {index === 0 && (
        <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-medium text-white">대표</span>
      )}
      {/* The second of a pair follows the first, and the last one has nothing to pair with. */}
      {(side || !last) && (
        <button
          type="button"
          onClick={onTogglePair}
          disabled={side === "right"}
          aria-pressed={side !== undefined}
          aria-label={side === "right" ? `${label}, 앞 장과 2열` : `${label}, 다음 장과 2열로 보기`}
          className="group absolute top-0 right-0 flex size-11 items-start justify-end p-1.5 outline-none"
        >
          <span
            className={cn(
              "flex h-7 items-center gap-1 rounded-md px-1.5 text-xs font-medium whitespace-nowrap text-white group-focus-visible:ring-3 group-focus-visible:ring-ring",
              side ? "bg-blue-600" : "bg-black/60",
            )}
          >
            <span className="flex gap-0.5" aria-hidden="true">
              <span className={cn("h-3 w-1.5 rounded-[1px] border border-white", side === "left" && "bg-white")} />
              <span className={cn("h-3 w-1.5 rounded-[1px] border border-white", side === "right" && "bg-white")} />
            </span>
            2열
          </span>
        </button>
      )}
      {item.kind === "video" && (
        <Play className="pointer-events-none absolute bottom-2 left-2 size-5 fill-white text-white drop-shadow" aria-hidden="true" />
      )}
      <button
        ref={handleRef}
        type="button"
        aria-label={`${label} 순서 바꾸기`}
        className="absolute right-0 bottom-0 flex size-11 cursor-grab touch-none items-end justify-end p-1.5 outline-none"
      >
        <span className="flex size-7 items-center justify-center rounded-md bg-black/60 text-white">
          <GripVertical className="size-4" aria-hidden="true" />
        </span>
      </button>
    </li>
  );
}
