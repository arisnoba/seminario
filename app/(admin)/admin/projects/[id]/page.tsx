import { ProjectEditor } from "@/components/admin/project-editor";
import { requireAdmin } from "@/lib/server/require-admin";

export default async function ProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  await requireAdmin();
  const { id } = await params;
  return <ProjectEditor key={id} id={id} />;
}
