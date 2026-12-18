import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import { CopyEmail } from "@/components/copy-email";
import { site } from "@/data/projects";
import styles from "./contact.module.css";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <SiteHeader current="contact" />
      <main className={styles.contact}>
        <h1>Contact</h1>
        <section className={styles.inquiry} aria-label="Collaboration inquiries">
          <p>For bookings and collaborations</p>
          <a className={styles.address} href={`mailto:${site.email}`}>{site.email} <span aria-hidden="true">↗</span></a>
          <CopyEmail email={site.email} buttonClass={styles.copy} statusClass={styles.status} />
          {site.prototype && <p className={styles.sample}>Sample email address for the prototype.</p>}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
