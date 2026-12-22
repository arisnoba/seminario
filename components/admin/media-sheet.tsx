"use client";

import { ArrowLeft, ArrowRight, Star, Trash2 } from "lucide-react";
import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { stillOf } from "@/lib/admin/project-rules";
import type { MediaItem } from "@/lib/admin/types";
import { FormField } from "./form-field";
import { Still } from "./still";

const FOCUS_STEP = 5;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-FOCUS_STEP, 0],
  ArrowRight: [FOCUS_STEP, 0],
  ArrowUp: [0, -FOCUS_STEP],
  ArrowDown: [0, FOCUS_STEP],
};

type Props = {
  item: MediaItem | undefined;
  index: number;
  count: number;
  onClose: () => void;
  onChange: (change: Partial<MediaItem>) => void;
  onMove: (to: number) => void;
  onRemove: () => void;
};

export function MediaSheet({ item, onClose, ...rest }: Props) {
  // Keeps the content in place while the sheet slides away.
  const [shown, setShown] = useState(item);
  if (item && item !== shown) setShown(item);

  return (
    <Drawer open={item !== undefined} onOpenChange={(open) => { if (!open) onClose(); }} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-2xl">
        {shown && <SheetBody item={shown} onClose={onClose} {...rest} />}
      </DrawerContent>
    </Drawer>
  );
}

function SheetBody({ item, index, count, onClose, onChange, onMove, onRemove }: Props & { item: MediaItem }) {
  const video = item.kind === "video";
  return (
    <>
      <DrawerHeader>
        <DrawerTitle>{video ? "영상" : "사진"} 편집</DrawerTitle>
        <DrawerDescription>{video ? "재생되는지 확인해보세요." : "잘릴 때 중심이 될 곳을 눌러주세요."}</DrawerDescription>
      </DrawerHeader>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        {video ? <VideoPlayer item={item} /> : <FocusPicker item={item} onChange={onChange} />}
        <div className="grid grid-cols-3 gap-2">
          <Button variant="outline" className="h-11" disabled={index <= 0} onClick={() => onMove(0)}><Star aria-hidden="true" /> 대표로</Button>
          <Button variant="outline" className="h-11" disabled={index <= 0} onClick={() => onMove(index - 1)}><ArrowLeft aria-hidden="true" /> 앞으로</Button>
          <Button variant="outline" className="h-11" disabled={index >= count - 1} onClick={() => onMove(index + 1)}>뒤로 <ArrowRight aria-hidden="true" /></Button>
        </div>
        <FormField id="media-alt" label="설명 (선택)">
          <Input
            id="media-alt"
            value={item.alt}
            onChange={(event) => onChange({ alt: event.target.value })}
            placeholder="화면을 볼 수 없는 방문자와 검색엔진에 읽혀요"
            className="h-11"
          />
        </FormField>
      </div>
      <DrawerFooter className="grid grid-cols-2 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button variant="destructive" className="h-11" onClick={onRemove}><Trash2 aria-hidden="true" /> 삭제</Button>
        <Button className="h-11" onClick={onClose}>완료</Button>
      </DrawerFooter>
    </>
  );
}

function VideoPlayer({ item }: { item: MediaItem }) {
  return (
    <video
      src={item.src}
      poster={item.poster ?? undefined}
      controls
      playsInline
      className="max-h-[42dvh] w-full rounded-lg bg-black"
    />
  );
}

function FocusPicker({ item, onChange }: { item: MediaItem; onChange: (change: Partial<MediaItem>) => void }) {
  const url = stillOf(item);
  const { x, y } = item.focus;

  function setFocus(nextX: number, nextY: number) {
    const clamp = (value: number) => Math.round(Math.min(100, Math.max(0, value)));
    onChange({ focus: { x: clamp(nextX), y: clamp(nextY) } });
  }

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    // Enter and Space also click, without a position.
    if (event.detail === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    setFocus(((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100);
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    setFocus(x + step[0], y + step[1]);
  }

  return (
    <div className="flex items-end justify-center gap-4">
      <button
        type="button"
        onClick={onClick}
        onKeyDown={onKeyDown}
        aria-label={`사진 중심점, 가로 ${x}% 세로 ${y}%. 화살표 키로 옮길 수 있어요.`}
        className="relative cursor-crosshair rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {url && (
          // eslint-disable-next-line @next/next/no-img-element -- Already sized for the site when uploaded.
          <img src={url} alt="" draggable={false} className="block max-h-[38dvh] rounded-lg" />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-8 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/.5),inset_0_0_0_1px_rgb(0_0_0/.5)]"
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      </button>
      <figure className="w-20 shrink-0 space-y-1.5">
        <Still src={stillOf(item)} focus={item.focus} className="aspect-4/5 w-full rounded-md" />
        <figcaption className="text-center text-xs text-muted-foreground">사이트 비율</figcaption>
      </figure>
    </div>
  );
}
