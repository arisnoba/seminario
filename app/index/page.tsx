import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import { Portrait } from "@/components/portrait";
import { projectHref, projects } from "@/data/projects";
import styles from "./index.module.css";

export const metadata: Metadata = { title: "Index" };

export default function IndexPage() {
  return (
    <>
      <SiteHeader current="index" />
      <main className={styles.index}>
        <div className={styles.heading}>
          <h1>Index</h1>
          <p>{String(projects.length).padStart(2, "0")} projects</p>
        </div>
        <ul className={styles.grid}>
          {projects.map((project) => (
            <li key={project.slug}>
              <a href={projectHref(project.slug)}>
                <Portrait photo={project.cover} mobilePhoto={project.mobileCover} cover={project.slug} />
                <div className={styles.name}>
                  <h2>{project.artist}</h2>
                  <p>{project.title}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
