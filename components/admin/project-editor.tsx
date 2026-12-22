"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { PROJECT_TYPES, validateProject, type ProjectErrors } from "@/lib/admin/project-rules";
import { repository, RepositoryError } from "@/lib/admin/repository";
import type { Visibility } from "@/lib/admin/types";
import { CreditsField } from "./credits-field";
import { FormField, invalidProps } from "./form-field";
import { MediaField } from "./media-field";
import { useProjectForm } from "./use-project-form";
import { VisibilityField } from "./visibility-field";

const LIST = "/admin";

// Top to bottom, to land on the first problem.
const FIELD_ORDER = ["media", "artist", "title", "year", "instagramUrl"] as const;

const MEDIA_HINTS: Record<Visibility, string> = {
  home: "첫 번째가 메인 대표 이미지예요. 나머지는 상세페이지에 순서대로 나와요.",
  archive: "첫 번째가 아카이브 hover 이미지예요. 한 장이면 충분해요.",
  hidden: "첫 번째가 대표 이미지예요.",
};

export function ProjectEditor({ id }: { id: string }) {
  const router = useRouter();
  const { project, isNew, dirty, restored, failed, update, flush, discard, close } = useProjectForm(id);
  const [attempted, setAttempted] = useState(false);
  const [pending, setPending] = useState(0);
  const [busy, setBusy] = useState(false);

  if (failed || !project) {
    return (
      <p role="status" className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
        {failed ? "프로젝트를 불러오지 못했어요. 페이지를 새로고침해주세요." : "불러오는 중…"}
      </p>
    );
  }

  const isHome = project.visibility === "home";
  // Quiet until the first save; after that, each error goes away as it is fixed.
  const errors: ProjectErrors = attempted ? validateProject(project) : {};

  async function save() {
    if (!project) return;
    const problems = validateProject(project);
    setAttempted(true);
    const first = FIELD_ORDER.find((field) => problems[field]);
    if (first) {
      const field = document.getElementById(first);
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    await leaveAfter(() => repository.save(project), "저장했어요.", "저장하지 못했어요. 입력한 내용은 남아 있으니 다시 시도해주세요.");
  }

  async function leaveAfter(work: () => Promise<unknown>, done: string, problem: string) {
    setBusy(true);
    try {
      await close(work);
      toast.success(done);
      router.push(LIST);
    } catch (error) {
      console.error(problem, error);
      toast.error(error instanceof RepositoryError ? error.message : problem);
      setBusy(false);
    }
  }

  async function goBack() {
    try {
      await flush();
      router.push(LIST);
    } catch {
      toast.error("작성 중인 내용을 보관하지 못했어요. 저장한 뒤 나가주세요.");
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => { event.preventDefault(); void save(); }}
      className="mx-auto min-h-dvh max-w-2xl"
    >
      <header className="sticky top-0 z-10 flex h-14 items-center gap-1 bg-background/95 px-2 backdrop-blur">
        <Button type="button" variant="ghost" className="size-11" aria-label="목록으로" disabled={pending > 0} onClick={() => void goBack()}>
          <ChevronLeft className="size-6" aria-hidden="true" />
        </Button>
        <h1 className="font-semibold">{isNew ? "새 프로젝트" : "프로젝트 수정"}</h1>
      </header>

      {restored && dirty && (
        <div role="status" className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl bg-muted py-2 pr-2 pl-4 text-sm">
          작성 중이던 내용을 불러왔어요.
          <Button type="button" variant="outline" className="h-11" onClick={() => { discard(); setAttempted(false); }}>
            {isNew ? "비우기" : "되돌리기"}
          </Button>
        </div>
      )}

      <div className="space-y-10 px-4 pt-2 pb-10">
        <MediaField
          media={project.media}
          hint={MEDIA_HINTS[project.visibility]}
          error={errors.media}
          pending={pending}
          onPendingChange={setPending}
          onChange={(change) => update((current) => ({ media: change(current.media) }))}
        />

        <VisibilityField value={project.visibility} onChange={(visibility) => update({ visibility })} />

        <section className="space-y-5">
          <h2 className="font-medium">기본 정보</h2>
          <FormField id="artist" label="아티스트" error={errors.artist}>
            <Input id="artist" className="h-11" autoComplete="off" value={project.artist} onChange={(event) => update({ artist: event.target.value })} {...invalidProps("artist", errors.artist)} />
          </FormField>
          <FormField id="title" label="제목" error={errors.title}>
            <Input id="title" className="h-11" autoComplete="off" value={project.title} onChange={(event) => update({ title: event.target.value })} {...invalidProps("title", errors.title)} />
          </FormField>
          <FormField id="client" label="클라이언트 (매체, 브랜드)">
            <Input id="client" className="h-11" autoComplete="off" value={project.client} onChange={(event) => update({ client: event.target.value })} />
            <p className="text-sm text-muted-foreground">아티스트를 비워두면 이 이름이 대신 나와요.</p>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="type" label="종류">
              <NativeSelect id="type" className="w-full [&>select]:h-11 [&>select]:text-base md:[&>select]:text-sm" value={project.type} onChange={(event) => update({ type: event.target.value })}>
                {!project.type && <NativeSelectOption value="">선택 안 함</NativeSelectOption>}
                {PROJECT_TYPES.map((type) => <NativeSelectOption key={type} value={type}>{type}</NativeSelectOption>)}
              </NativeSelect>
            </FormField>
            <FormField id="year" label="연도" error={errors.year}>
              <Input id="year" className="h-11" inputMode="numeric" maxLength={4} autoComplete="off" value={project.year} onChange={(event) => update({ year: event.target.value })} {...invalidProps("year", errors.year)} />
            </FormField>
          </div>
        </section>

        <section className="space-y-5">
          <div>
            <h2 className="font-medium">상세페이지</h2>
            {!isHome && (
              <p className="text-sm text-muted-foreground">
                메인에 노출할 때만 입력하면 돼요.{project.credits || project.role ? " 입력해둔 내용은 그대로 보관돼요." : ""}
              </p>
            )}
          </div>
          {/* The Instagram address is checked in every state, so its error must stay visible. */}
          {(isHome || errors.instagramUrl) && (
            <>
              <CreditsField value={project.credits} onChange={(credits) => update({ credits })} />
              <FormField id="role" label="담당 역할 (선택)">
                <Input id="role" className="h-11" autoComplete="off" placeholder="Hair Direction, On-Set Styling" value={project.role} onChange={(event) => update({ role: event.target.value })} />
              </FormField>
              <FormField id="instagramUrl" label="인스타그램 게시물 주소 (선택)" error={errors.instagramUrl}>
                <Input id="instagramUrl" type="url" className="h-11" autoComplete="off" placeholder="https://www.instagram.com/p/…" value={project.instagramUrl} onChange={(event) => update({ instagramUrl: event.target.value })} {...invalidProps("instagramUrl", errors.instagramUrl)} />
              </FormField>
            </>
          )}
        </section>

        {!isNew && (
          <AlertDialog>
            <AlertDialogTrigger render={<Button type="button" variant="destructive" className="h-11 w-full" disabled={busy} />}>
              프로젝트 삭제
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>이 프로젝트를 삭제할까요?</AlertDialogTitle>
                <AlertDialogDescription>사진과 영상도 함께 삭제되고 되돌릴 수 없어요.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="h-11">취소</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  className="h-11"
                  disabled={busy}
                  onClick={() => void leaveAfter(() => repository.remove(project.id), "삭제했어요.", "삭제하지 못했어요. 다시 시도해주세요.")}
                >
                  삭제
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <div className="sticky bottom-0 z-10 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <Button type="submit" className="h-12 w-full text-base" disabled={busy || pending > 0 || (!dirty && !isNew)}>
          {pending > 0 ? `파일 처리 중 (${pending})` : busy ? "저장 중…" : "저장"}
        </Button>
      </div>
    </form>
  );
}
