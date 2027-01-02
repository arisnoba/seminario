"use client";

import { useEffect, type RefObject } from "react";
import { accentOf } from "@/lib/accent";
import { variantNames } from "@/lib/photo-variants";

const SAMPLE = 32;

async function readAccent(src: string) {
  const image = new Image();
  // The smallest copy of an uploaded photo is plenty; other photos have none.
  image.src = src.startsWith("/media/") ? variantNames(src)[0] ?? src : src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SAMPLE;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, SAMPLE, SAMPLE);
  return accentOf(context.getImageData(0, 0, SAMPLE, SAMPLE).data);
}

/**
 * Gives each `[data-accent-from]` row the colour that stands out in its photo, read from a tiny
 * copy as the row nears the screen. Rows without one keep the plain grey from the stylesheet.
 */
export function useRowAccents(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const near = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        near.unobserve(target);
        const row = target as HTMLElement;
        // The colour is decoration: a photo that fails to load leaves the row grey.
        void readAccent(row.dataset.accentFrom ?? "").catch(() => null).then((accent) => {
          if (!accent) return;
          row.style.setProperty("--row-background", accent.background);
          row.style.setProperty("--row-ink", accent.ink === "dark" ? "var(--ink)" : "var(--paper)");
        });
      }
    }, { rootMargin: "50% 0px" });
    for (const row of element.querySelectorAll("[data-accent-from]")) near.observe(row);
    return () => near.disconnect();
  }, [list]);
}
