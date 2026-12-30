"use client";

import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { projectHref } from "@/data/projects";
import type { ArchiveRow } from "@/lib/public-project";
import { Portrait } from "./portrait";
import { useRowAccents } from "./use-row-accents";
import styles from "./archive-list.module.css";

export function ArchiveList({ projects }: { projects: ArchiveRow[] }) {
  const list = useRef<HTMLUListElement>(null);
  useRowAccents(list);
  const [hovered, setHovered] = useState<ArchiveRow | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  function onMove(event: MouseEvent<HTMLLIElement>) {
    setCursor({ x: event.clientX, y: event.clientY });
  }

  const previewStyle = { "--preview-x": `${cursor.x}px`, "--preview-y": `${cursor.y}px` } as CSSProperties;
  // An opened row already shows its photo.
  const preview = hovered && hovered.slug !== opened ? hovered : null;

  return (
    <div className={styles.wrap}>
      <ul ref={list} className={styles.list}>
        {projects.map((project) => {
          const open = opened === project.slug;
          const photoId = `archive-photo-${project.slug}`;
          return (
            <li
              key={project.slug}
              className={styles.row}
              data-accent-from={project.cover.src}
              onMouseEnter={() => setHovered(project)}
              onMouseMove={onMove}
              onMouseLeave={() => setHovered((current) => (current === project ? null : current))}
            >
              {project.hasPage ? (
                <a href={projectHref(project.slug)} className={styles.line}><Fields project={project} /></a>
              ) : (
                <>
                  {/* No detail page to go to. Without a hover, on touch or by keyboard, this shows the photo. */}
                  <button
                    type="button"
                    className={styles.line}
                    aria-expanded={open}
                    aria-controls={photoId}
                    onClick={() => setOpened(open ? null : project.slug)}
                  >
                    <Fields project={project} />
                  </button>
                  <div id={photoId} className={styles.photo} hidden={!open}>
                    {open && <Portrait photo={project.cover} sizes="360px" />}
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <div className={styles.preview} aria-hidden="true" data-visible={preview !== null} style={previewStyle}>
        {preview && <Portrait photo={preview.cover} sizes="300px" cover={preview.slug} />}
      </div>
    </div>
  );
}

function Fields({ project }: { project: ArchiveRow }) {
  const { title, artist } = project.heading;
  const fields = [["Project", title], ["Artist", artist], ["Type", project.type], ["Year", project.year]];
  // The cell stays without an artist, so the columns keep their places.
  return fields.map(([label, value]) => (
    <span key={label} className={styles.field} data-field={label.toLowerCase()}>
      {(value || label !== "Artist") && <><span className={styles.label}>{label}</span> {value}</>}
    </span>
  ));
}
