"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { moveWithin, validateProject } from "@/lib/admin/project-rules";
import { newId } from "@/lib/admin/new-id";
import { repository, RepositoryError } from "@/lib/admin/repository";
import type { AdminProject } from "@/lib/admin/types";
import { SignOutButton } from "./auth-buttons";
import { BrowserImport } from "./browser-import";
import { CoverClips } from "./cover-clips";
import { ProjectRow } from "./project-row";

type Tab = "all" | "home";

const FILTERS = {
  all: { label: "모든 상태", matches: () => true },
  hidden: { label: "비공개", matches: ({ visibility }: AdminProject) => visibility === "hidden" },
  artist: { label: "아티스트 없음", matches: ({ artist }: AdminProject) => !artist.trim() },
  credits: { label: "크레딧 없음", matches: ({ credits }: AdminProject) => !credits.trim() },
};
type Filter = keyof typeof FILTERS;

const SAVE_FAILED = "저장하지 못했어요. 다시 시도해주세요.";

// Outlives the list, so coming back from the editor lands where it was left.
let lastView: { tab: Tab; filter: Filter; query: string; scrollY: number } = { tab: "all", filter: "all", query: "", scrollY: 0 };

/** `signOut` shows the button, when a login is in use. */
export function ProjectList({ signOut }: { signOut: boolean }) {
  const router = useRouter();
  const [projects, setProjects] = useState<AdminProject[]>();
  const [drafts, setDrafts] = useState<AdminProject[]>([]);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>(lastView.tab);
  const [filter, setFilter] = useState<Filter>(lastView.filter);
  const [query, setQuery] = useState(lastView.query);

  const load = useCallback(
    () => repository.load().then(
      (content) => { setProjects(content.projects); setDrafts(content.drafts); },
      () => setFailed(true),
    ),
    [],
  );

  useEffect(() => { void load(); }, [load]);

  // The rows arrive after the page does, so the browser cannot restore the position itself.
  const loaded = projects !== undefined;
  useLayoutEffect(() => { if (loaded) window.scrollTo(0, lastView.scrollY); }, [loaded]);

  if (failed) return <Message>목록을 불러오지 못했어요. 페이지를 새로고침해주세요.</Message>;
  if (!projects) return <Message>불러오는 중…</Message>;

  const editPath = (id: string) => `/admin/projects/${id}`;
  const draftIds = new Set(drafts.map(({ id }) => id));
  const savedIds = new Set(projects.map(({ id }) => id));
  const newDrafts = drafts.filter(({ id }) => !savedIds.has(id));
  const homeCount = projects.filter(({ visibility }) => visibility === "home").length;
  const words = query.trim().toLowerCase();
  const visible = projects.filter(
    (project) =>
      (tab === "all" || project.visibility === "home") &&
      FILTERS[filter].matches(project) &&
      `${project.artist} ${project.client} ${project.title} ${project.year}`.toLowerCase().includes(words),
  );

  async function setHome(project: AdminProject, home: boolean) {
    const next: AdminProject = { ...project, visibility: home ? "home" : "archive" };
    const [problem] = Object.values(validateProject(next));
    if (problem) {
      toast.error(problem, { action: { label: "수정", onClick: () => router.push(editPath(project.id)) } });
      return;
    }
    const replace = (item: AdminProject) => setProjects((list) => list?.map((old) => (old.id === item.id ? item : old)));
    replace(next);
    try {
      await repository.setVisibility(project.id, next.visibility);
    } catch (error) {
      replace(project);
      toast.error(error instanceof RepositoryError ? error.message : SAVE_FAILED);
    }
  }

  async function reorder(from: number, to: number) {
    if (!projects || from === to) return;
    const before = projects;
    const order = moveWithin(before.map(({ id }) => id), visible.map(({ id }) => id), from, to);
    const byId = new Map(before.map((project) => [project.id, project]));
    setProjects(order.flatMap((id) => byId.get(id) ?? []));
    try {
      await repository.reorder(order);
    } catch {
      setProjects(before);
      toast.error(SAVE_FAILED);
    }
  }

  return (
    <div
      className="mx-auto min-h-dvh max-w-2xl pb-32"
      // Read on the click that leaves: by unmount the editor has already moved the page.
      onClickCapture={() => { lastView = { tab, filter, query, scrollY: window.scrollY }; }}
    >
      <header className="sticky top-0 z-10 space-y-3 bg-background/95 px-4 pt-4 pb-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">프로젝트</h1>
          {signOut && <SignOutButton />}
        </div>
        <div className="flex gap-2">
          <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
            <TabsList aria-label="프로젝트 보기" className="h-11!">
              <TabsTrigger value="all" className="px-3">전체 {projects.length}</TabsTrigger>
              <TabsTrigger value="home" className="px-3">메인 {homeCount}</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              aria-label="프로젝트 검색"
              placeholder="검색"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 pl-9"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <NativeSelect
            aria-label="상태로 거르기"
            className="[&>select]:h-11"
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
          >
            {Object.entries(FILTERS).map(([key, { label }]) => <NativeSelectOption key={key} value={key}>{label}</NativeSelectOption>)}
          </NativeSelect>
          <span role="status" className="text-sm text-muted-foreground">{visible.length}개</span>
        </div>
      </header>

      <main className="px-4">
        <BrowserImport onImported={load} />
        <CoverClips projects={projects} onDone={load} />
        {newDrafts.length > 0 && tab === "all" && filter === "all" && !words && (
          <ul aria-label="작성 중인 새 프로젝트" className="mb-2 border-b pb-2">
            {newDrafts.map((draft) => (
              <ProjectRow key={draft.id} project={draft} href={editPath(draft.id)} draft />
            ))}
          </ul>
        )}

        <DragDropProvider
          onDragEnd={(event) => {
            const { source } = event.operation;
            if (!event.canceled && isSortable(source)) void reorder(source.initialIndex, source.index);
          }}
        >
          <ul aria-label="프로젝트 목록">
            {visible.map((project, index) => (
              <ProjectRow
                key={project.id}
                project={project}
                href={editPath(project.id)}
                draft={draftIds.has(project.id)}
                index={words ? undefined : index}
                onHomeChange={(home) => void setHome(project, home)}
              />
            ))}
          </ul>
        </DragDropProvider>

        {visible.length === 0 && (
          <p className="py-16 text-center text-sm text-muted-foreground">
            {words || filter !== "all" ? "조건에 맞는 프로젝트가 없어요." : tab === "home" ? "메인에 노출된 프로젝트가 없어요. 전체 목록에서 스위치를 켜주세요." : "아직 프로젝트가 없어요. 첫 프로젝트를 올려보세요."}
          </p>
        )}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex justify-center bg-linear-to-t from-background via-background/90 to-transparent px-4 pt-8 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button
          className="pointer-events-auto h-12 w-full max-w-sm text-base"
          onClick={() => router.push(editPath(newId()))}
        >
          <Plus aria-hidden="true" /> 새 프로젝트
        </Button>
      </div>
    </div>
  );
}

function Message({ children }: { children: string }) {
  return <p role="status" className="flex min-h-dvh items-center justify-center px-6 text-center text-sm text-muted-foreground">{children}</p>;
}
