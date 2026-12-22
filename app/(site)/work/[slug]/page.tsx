import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import { CreditText } from "@/components/credit-text";
import { PhotoStream } from "@/components/photo-stream";
import { Portrait } from "@/components/portrait";
import { ProjectVideo } from "@/components/project-video";
import { JsonLd } from "@/components/json-ld";
import { parseCredits } from "@/lib/credits";
import { projectMetadata, projectSchema } from "@/lib/seo";
import { getPublicProjects } from "@/lib/server/public-content";
import styles from "./work.module.css";

type Params = { params: Promise<{ slug: string }> };

async function findProject(slug: string) {
  return (await getPublicProjects()).find((project) => project.hasPage && project.slug === slug);
}

export async function generateStaticParams() {
  return (await getPublicProjects()).filter(({ hasPage }) => hasPage).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await findProject(slug);
  return project ? projectMetadata(project) : {};
}

export default async function WorkPage({ params }: Params) {
  const { slug } = await params;
  const project = await findProject(slug);
  if (!project) notFound();

  const meta = [
    { label: "Client", value: project.client },
    { label: "Year", value: project.year },
    { label: "Role", value: project.role },
  ].filter(({ value }) => value);
  const credits = parseCredits(project.credits);

  return (
    <>
      <JsonLd schema={projectSchema(project)} />
      <SiteHeader />
      <main className={styles.work}>
        <article className={styles.layout}>
          <PhotoStream className={styles.stream}>
            {project.media.map((item, index) => (
              <figure key={item.id}>
                {item.kind === "video" ? (
                  <ProjectVideo video={item} cover={index === 0 ? project.slug : undefined} />
                ) : (
                  <div className={styles.photo} data-photo="" data-reveal={index === 0 ? undefined : ""}>
                    <Portrait photo={item} sizes="(max-width: 860px) 100vw, 61vw" quality={85} cover={index === 0 ? project.slug : undefined} priority={index === 0} natural />
                  </div>
                )}
              </figure>
            ))}
          </PhotoStream>
          <div className={styles.rail}>
            <header className={styles.title}>
              <h1>{project.artist}</h1>
              {project.title && <p>{project.title}</p>}
            </header>
            <dl className={styles.meta}>
              {meta.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            {credits.length > 0 && (
              <>
                <h2 id="credits-heading" className={styles.creditsHeading}>Credits</h2>
                <div className={styles.credits}>
                  {credits.map((group, groupIndex) => (
                    <dl key={groupIndex}>
                      {group.map(({ role, name }, index) => (
                        <div key={index} className={role ? undefined : styles.note}>
                          {role && <dt>{role}</dt>}
                          <dd><CreditText text={name} /></dd>
                        </div>
                      ))}
                    </dl>
                  ))}
                </div>
              </>
            )}
            <div className={styles.railFoot}>
              {project.instagramUrl ? (
                <a href={project.instagramUrl} target="_blank" rel="noreferrer">Original post</a>
              ) : null}
              <a href="/contact">Work together</a>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
