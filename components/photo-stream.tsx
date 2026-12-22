"use client";

import { useRef, type ReactNode } from "react";
import { usePhotoMotion } from "./use-photo-motion";

export function PhotoStream({ className, children }: { className?: string; children: ReactNode }) {
  const stream = useRef<HTMLDivElement>(null);
  usePhotoMotion(stream);
  return <div ref={stream} className={className}>{children}</div>;
}
