"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { projectHref, type Project } from "@/data/projects";
import { Portrait } from "./portrait";
import styles from "./cover-gallery.module.css";

const formatNumber = (value: number) => String(value).padStart(2, "0");

export function CoverGallery({ projects, repeats }: { projects: Project[]; repeats: number }) {
  const covers = Array.from({ length: repeats }, () => projects).flat();
  const [active, setActive] = useState(0);

  useEffect(() => {
    function restoreSelection() {
      const index = window.history.state?.seminarioGallery?.index;
      if (Number.isInteger(index) && index >= 0 && index < covers.length) setActive(index);
    }

    const frame = requestAnimationFrame(restoreSelection);
    window.addEventListener("pageshow", restoreSelection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", restoreSelection);
    };
  }, [covers.length]);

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
    return <p className={styles.empty}><a href="/index">Browse the project index ↗</a></p>;
  }

  return (
    <section className={styles.gallery} aria-label="Selected work">
      <svg className={styles.filters} aria-hidden="true" focusable="false">
        <defs>
          <filter id="seminario-cover-optics" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
            <feOffset in="red" dx="3.3" result="red-shifted" />
            <feComposite in="red-shifted" in2="red" operator="over" result="red-filled" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
            <feOffset in="blue" dx="-3.3" result="blue-shifted" />
            <feComposite in="blue-shifted" in2="blue" operator="over" result="blue-filled" />
            <feBlend in="red-filled" in2="green" mode="screen" result="red-green" />
            <feBlend in="red-green" in2="blue-filled" mode="screen" />
          </filter>
        </defs>
      </svg>
      <ul className={styles.rail} data-cover-rail="">
        {covers.map((project, index) => (
          <li key={`${index}-${project.slug}`} className={styles.slide} data-active={index === active}>
            <a href={projectHref(project.slug)} onClick={(event) => onOpen(event, index)}>
              <div className={styles.frame}>
                <Portrait photo={project.cover} mobilePhoto={project.mobileCover} cover={project.slug} priority={index === 0} />
                <div className={styles.optics} aria-hidden="true">
                  <Portrait photo={project.cover} mobilePhoto={project.mobileCover} />
                </div>
              </div>
              <div className={styles.caption}>
                <span className={styles.number} aria-hidden="true">{formatNumber(index + 1)}</span>
                <div>
                  <span className={styles.artist}>{project.artist}</span>
                  <span className={styles.project}>{project.title}</span>
                </div>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
