"use client";

import { useEffect } from "react";
import { attachHeaderInk } from "@/lib/header-ink";

export function HeaderInk() {
  useEffect(() => attachHeaderInk(), []);
  return null;
}
