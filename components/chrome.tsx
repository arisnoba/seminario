/* eslint-disable @next/next/no-html-link-for-pages -- Native navigation enables cross-document cover transitions. */
import { site } from "@/data/projects";
import styles from "./chrome.module.css";

export function SiteHeader({ home, current }: { home?: boolean; current?: "index" | "contact" }) {
  return (
    <header className={home ? styles.masthead : styles.header}>
      <div className={styles.bar}>
        {home ? (
          <>
            <h1 className={styles.title}>{site.name}</h1>
            <p className={styles.role}><span aria-hidden="true" />{site.role}</p>
          </>
        ) : (
          <a href="/" className={styles.wordmark} aria-label="Seminario home">{site.name}</a>
        )}
        <nav aria-label="Main navigation" className={styles.nav}>
          <a href="/index" aria-current={current === "index" ? "page" : undefined}>Index</a>
          <a href="/contact" aria-current={current === "contact" ? "page" : undefined}>Contact <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <a href="/">Seminario</a>
      {site.prototype && <p>Portfolio prototype <span aria-hidden="true">/</span> Fictional projects</p>}
      <a className={styles.footerContact} href="/contact">Contact ↗</a>
    </footer>
  );
}
