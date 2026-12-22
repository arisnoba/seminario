import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import { ArchiveList } from "@/components/archive-list";
import { getPublicProjects } from "@/lib/server/public-content";
import styles from "./archive.module.css";

export const metadata: Metadata = { title: "Archive" };

export default async function ArchivePage() {
  const projects = await getPublicProjects();
  return (
    <>
      <SiteHeader current="archive" />
      <main className={styles.archive}>
        <div className={styles.heading}>
          <h1>Archive</h1>
          <p>{projects.length} {projects.length === 1 ? "project" : "projects"}</p>
        </div>
        <ArchiveList projects={projects} />
      </main>
      <SiteFooter />
    </>
  );
}
