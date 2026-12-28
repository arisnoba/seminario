import { ProjectList } from "@/components/admin/project-list";
import { requireAdmin } from "@/lib/server/require-admin";

export default async function AdminPage() {
  return <ProjectList signOut={await requireAdmin()} />;
}
