"use client";

import { useRef, type ReactNode } from "react";
import { usePhotoMotion } from "./use-photo-motion";

/** Photos are larger here than on the home page, so the same effects would feel stronger. */
const MOTION_STRENGTH = 0.6;

export function PhotoStream({ className, children }: { className?: string; children: ReactNode }) {
  const stream = useRef<HTMLDivElement>(null);
  usePhotoMotion(stream, { strength: MOTION_STRENGTH });
  return <div ref={stream} className={className}>{children}</div>;
}
