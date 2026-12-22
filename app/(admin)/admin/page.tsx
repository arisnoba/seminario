import { notFound } from "next/navigation";
import { ProjectList } from "@/components/admin/project-list";
import { adminEnabled } from "@/lib/server/admin-access";

export default function AdminPage() {
  if (!adminEnabled) notFound();
  return <ProjectList />;
}
