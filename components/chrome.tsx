/* eslint-disable @next/next/no-html-link-for-pages -- Native navigation enables cross-document cover transitions. */
import { site } from "@/data/projects";
import { HeaderInk } from "./header-ink";
import styles from "./chrome.module.css";

const BLUR_LAYERS = 6;

export function SiteHeader({ home, current }: { home?: boolean; current?: "archive" | "about" | "contact" }) {
  return (
    <>
      {/* Outside the header, whose stacking context would lift it over the photos. */}
      {home && <h1 className={styles.title}>{site.name}</h1>}
      <header className={styles.header}>
        <div className={styles.blur} aria-hidden="true">
          {Array.from({ length: BLUR_LAYERS }, (_, layer) => <span key={layer} />)}
        </div>
        <a href="/" className={styles.wordmark} data-ink="dark" aria-label="Seminario home" aria-current={home ? "page" : undefined}>{site.name}</a>
        <nav aria-label="Main navigation" className={styles.nav}>
          <a href="/archive" data-ink="dark" aria-current={current === "archive" ? "page" : undefined}>Archive</a>
          <a href="/about" data-ink="dark" aria-current={current === "about" ? "page" : undefined}>About</a>
          <a href="/contact" data-ink="dark" aria-current={current === "contact" ? "page" : undefined}>Contact</a>
        </nav>
        <HeaderInk />
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <p>© {new Date().getFullYear()} <a href="/">Seminario</a>. All rights reserved.</p>
      <a className={styles.footerContact} href="/contact">Contact</a>
    </footer>
  );
}
