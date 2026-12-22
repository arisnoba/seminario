"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import { projectHref } from "@/data/projects";
import type { PublicProject } from "@/lib/public-project";
import { CoverVideo } from "./cover-video";
import { Portrait } from "./portrait";
import { usePhotoMotion } from "./use-photo-motion";
import styles from "./cover-gallery.module.css";

const COLUMNS = 4;
const COLUMN_DELAY_MS = 70;
/** Photos wait this long after the page starts, so the big name behind them opens first. */
const OPENING_MS = 950;

export function CoverGallery({ projects, repeats }: { projects: PublicProject[]; repeats: number }) {
  const covers = Array.from({ length: repeats }, () => projects).flat();
  const rail = useRef<HTMLUListElement>(null);
  usePhotoMotion(rail, { openingMs: OPENING_MS });

  function onOpen(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    window.history.replaceState({
      ...window.history.state,
      seminarioGallery: {
        index,
        top: window.scrollY,
        viewport: document.documentElement.clientWidth,
      },
    }, "");
  }

  if (covers.length === 0) {
    return <p className={styles.empty}><a href="/archive">Browse the project archive</a></p>;
  }

  return (
    <section className={styles.gallery} aria-label="Selected work">
      <ul ref={rail} className={styles.rail} data-cover-rail="">
        {covers.map((project, index) => (
          <li key={`${index}-${project.slug}`} className={styles.slide}>
            <a href={projectHref(project.slug)} onClick={(event) => onOpen(event, index)}>
              <div
                className={styles.frame}
                data-photo=""
                data-reveal=""
                // A moving cover travels with its video, not just the still under it.
                data-project-cover={project.coverVideo ? project.slug : undefined}
                style={{ "--reveal-delay": `${(index % COLUMNS) * COLUMN_DELAY_MS}ms` } as CSSProperties}
              >
                <Portrait photo={project.cover} sizes="(max-width: 760px) 45vw, 18vw" cover={project.coverVideo ? undefined : project.slug} priority={index < COLUMNS} />
                {project.coverVideo && <CoverVideo src={project.coverVideo} position={project.cover.position} />}
              </div>
              <div className={styles.caption}>
                <span className={styles.artist}>{project.artist}</span>
                <span className={styles.project}>{project.title || project.year}</span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
