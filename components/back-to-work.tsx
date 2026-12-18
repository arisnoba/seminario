"use client";

import { useEffect, useState } from "react";

export function BackToWork({ className }: { className?: string }) {
  const [from, setFrom] = useState("/index");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!document.referrer || history.length < 2) return;
      const previous = new URL(document.referrer);
      if (previous.origin === location.origin && previous.pathname === "/") setFrom("/");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <a
      className={className}
      href={from}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!document.referrer || history.length < 2) return;
        const previous = new URL(document.referrer);
        if (previous.origin !== location.origin || !["/", "/index"].includes(previous.pathname)) return;
        event.preventDefault();
        history.back();
      }}
    >
      <span aria-hidden="true">←</span> {from === "/" ? "Selected work" : "Index"}
    </a>
  );
}
