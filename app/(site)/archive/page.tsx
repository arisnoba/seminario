import { SiteFooter, SiteHeader } from "@/components/chrome";
import { ArchiveList } from "@/components/archive-list";
import { JsonLd } from "@/components/json-ld";
import { seo } from "@/data/seo";
import { toArchiveRow } from "@/lib/public-project";
import { archiveSchema, pageMetadata } from "@/lib/seo";
import { getPublicProjects } from "@/lib/server/public-content";
import styles from "./archive.module.css";

export const metadata = pageMetadata({ path: "/archive", title: "Archive", description: seo.archiveDescription });

export default async function ArchivePage() {
  const projects = await getPublicProjects();
  return (
    <>
      <JsonLd schema={archiveSchema(projects)} />
      <SiteHeader current="archive" />
      <main className={styles.archive}>
        <div className={styles.heading}>
          <h1>Archive</h1>
          <p>{projects.length} {projects.length === 1 ? "project" : "projects"}</p>
        </div>
        <ArchiveList projects={projects.map(toArchiveRow)} />
      </main>
      <SiteFooter />
    </>
  );
}
