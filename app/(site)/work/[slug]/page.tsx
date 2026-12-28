import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import { CreditText } from "@/components/credit-text";
import { EditProjectLink } from "@/components/edit-project-link";
import { PhotoStream } from "@/components/photo-stream";
import { Portrait } from "@/components/portrait";
import { ProjectVideo } from "@/components/project-video";
import { JsonLd } from "@/components/json-ld";
import { parseCredits } from "@/lib/credits";
import { pairMedia } from "@/lib/media-pairs";
import type { PublicMedia } from "@/lib/public-project";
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

/** Width over height. Without a known size, the shape `Portrait` and `ProjectVideo` fall back to. */
const shapeOf = ({ kind, width, height }: PublicMedia) => (width && height ? width / height : kind === "video" ? 16 / 9 : 4 / 5);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** `share` is its part of the row's width. Shared out by shape, a pair is equally tall without cropping. */
function WorkMedia({ item, share, cover }: { item: PublicMedia; share: number; cover?: string }) {
  const sizes = `(max-width: 860px) ${Math.ceil(100 * share)}vw, ${Math.ceil(61 * share)}vw`;
  return (
    <figure style={share < 1 ? { flexGrow: share } : undefined}>
      {item.kind === "video" ? (
        <ProjectVideo video={item} cover={cover} />
      ) : (
        <div className={styles.photo} data-photo="" data-reveal={cover ? undefined : ""}>
          <Portrait photo={item} sizes={sizes} quality={85} cover={cover} priority={cover !== undefined} natural />
        </div>
      )}
    </figure>
  );
}

export default async function WorkPage({ params }: Params) {
  const { slug } = await params;
  const project = await findProject(slug);
  if (!project) notFound();
  const { heading } = project;

  const meta = [
    { label: "Artist", value: heading.artist, wide: true },
    { label: "Role", value: project.role },
    { label: "Year", value: project.year },
  ].filter(({ value }) => value);
  const credits = parseCredits(project.credits);

  return (
    <>
      <JsonLd schema={projectSchema(project)} />
      <SiteHeader />
      <main className={styles.work}>
        <article className={styles.layout}>
          <PhotoStream className={styles.stream}>
            {pairMedia(project.media).map((row) => {
              const figures = row.map((item) => (
                <WorkMedia key={item.id} item={item} share={shapeOf(item) / sum(row.map(shapeOf))} cover={item === project.media[0] ? project.slug : undefined} />
              ));
              return row.length > 1 ? <div key={row[0].id} className={styles.pair}>{figures}</div> : figures;
            })}
          </PhotoStream>
          <div className={styles.rail}>
            <header className={styles.title}>
              <h1>{heading.title}</h1>
              {heading.client && <p>{heading.client}</p>}
            </header>
            <dl className={styles.meta}>
              {meta.map(({ label, value, wide }) => <div key={label} className={wide ? styles.wide : undefined}><dt>{label}</dt><dd>{value}</dd></div>)}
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
              <a href="/contact">Work together</a>
              <EditProjectLink slug={project.slug} className={styles.edit} />
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
