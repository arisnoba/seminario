"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createProject } from "@/lib/admin/project-rules";
import { repository } from "@/lib/admin/repository";
import type { AdminProject } from "@/lib/admin/types";

const DRAFT_DELAY_MS = 400;

const same = (a: AdminProject, b: AdminProject) => JSON.stringify(a) === JSON.stringify(b);

export type ProjectUpdate = Partial<AdminProject> | ((project: AdminProject) => Partial<AdminProject>);

/**
 * Loads a project and keeps unsaved edits as a draft. Phones drop background tabs, and
 * copying a caption from Instagram puts this one in the background.
 */
export function useProjectForm(id: string) {
  const [saved, setSaved] = useState<AdminProject>();
  const [project, setProject] = useState<AdminProject>();
  const [isNew, setIsNew] = useState(false);
  const [restored, setRestored] = useState(false);
  const [failed, setFailed] = useState(false);
  const closed = useRef(false);
  const hasDraft = useRef(false);
  // Draft writes run in order, and a save waits for the last one so it cannot bring the draft back.
  const writes = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    let current = true;
    repository.load().then(
      ({ projects, drafts }) => {
        if (!current) return;
        const stored = projects.find((item) => item.id === id);
        const draft = drafts.find((item) => item.id === id);
        hasDraft.current = draft !== undefined;
        const base = stored ?? createProject(id, new Date().getFullYear());
        setSaved(base);
        setProject(draft ?? base);
        setIsNew(!stored);
        setRestored(draft !== undefined);
      },
      () => current && setFailed(true),
    );
    return () => { current = false; };
  }, [id]);

  const dirty = project !== undefined && saved !== undefined && !same(project, saved);

  const storeDraft = useCallback((draft: AdminProject, keep: boolean) => {
    const write = writes.current.catch(() => undefined).then(async () => {
      if (closed.current || (!keep && !hasDraft.current)) return;
      hasDraft.current = keep;
      await (keep ? repository.saveDraft(draft) : repository.removeDraft(draft.id));
    });
    writes.current = write;
    return write;
  }, []);

  useEffect(() => {
    if (!project || !saved) return;
    const store = () => {
      storeDraft(project, dirty).catch((error) => console.error("Draft was not stored", error));
    };
    const timer = setTimeout(store, DRAFT_DELAY_MS);
    // Leaving within the delay must not lose the last edit.
    const onHide = () => { if (document.visibilityState === "hidden") store(); };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [project, saved, dirty, storeDraft]);

  const update = useCallback((change: ProjectUpdate) => {
    setProject((current) => current && { ...current, ...(typeof change === "function" ? change(current) : change) });
  }, []);

  /** Writes the last edits before moving to another screen. */
  const flush = async () => {
    if (project) await storeDraft(project, dirty);
  };

  const discard = () => {
    setProject(saved);
    setRestored(false);
  };

  /** Stops drafts for good, once the project is saved or deleted. */
  const close = async (work: () => Promise<unknown>) => {
    closed.current = true;
    await writes.current.catch(() => undefined);
    try {
      await work();
    } catch (error) {
      closed.current = false;
      throw error;
    }
  };

  return { project, isNew, dirty, restored, failed, update, flush, discard, close };
}
