import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackToWork } from "@/components/back-to-work";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import { Portrait } from "@/components/portrait";
import { projects, site } from "@/data/projects";
import styles from "./work.module.css";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  return project ? { title: `${project.artist} — ${project.title}` } : {};
}

export default async function WorkPage({ params }: Params) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <>
      <SiteHeader />
      <main className={styles.work}>
        <BackToWork className={styles.back} />
        <article className={styles.layout}>
          <div className={styles.stream}>
            <figure>
              <Portrait photo={project.cover} mobilePhoto={project.mobileCover} cover={project.slug} priority />
            </figure>
            <figure>
              <Portrait photo={project.silhouette} />
            </figure>
            <figure>
              <Portrait photo={project.texture} />
            </figure>
          </div>
          <div className={styles.rail}>
            <header className={styles.title}>
              <h1>{project.artist}</h1>
              <p className={styles.projectName}>{project.title}</p>
            </header>
            <dl className={styles.meta}>
              <div><dt>Client</dt><dd>{project.client}</dd></div>
              <div><dt>Year</dt><dd>{project.year}</dd></div>
              <div><dt>Project</dt><dd>{project.type}</dd></div>
              <div><dt>Role</dt><dd>{project.role}</dd></div>
            </dl>
            <h2 id="credits-heading" className={styles.creditsHeading}>Credits</h2>
            <dl className={styles.credits}>
              {project.credits.map(({ role, name }) => (
                <div key={role}>
                  <dt>{role}</dt>
                  <dd>{name}</dd>
                </div>
              ))}
            </dl>
            <div className={styles.railFoot}>
              {project.instagramUrl ? (
                <a href={project.instagramUrl} target="_blank" rel="noreferrer">Original post ↗</a>
              ) : null}
              {site.prototype && <p className={styles.sample}>Fictional project with AI-generated imagery.</p>}
              <a href="/contact" className={styles.contact}>Work together <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
