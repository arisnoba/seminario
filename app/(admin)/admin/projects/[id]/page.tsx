import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/project-editor";
import { adminEnabled } from "@/lib/server/admin-access";

export default async function ProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  if (!adminEnabled) notFound();
  const { id } = await params;
  return <ProjectEditor key={id} id={id} />;
}
