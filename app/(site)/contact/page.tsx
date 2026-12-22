import { SiteFooter, SiteHeader } from "@/components/chrome";
import { CopyEmail } from "@/components/copy-email";
import { JsonLd } from "@/components/json-ld";
import { site } from "@/data/projects";
import { seo } from "@/data/seo";
import { contactSchema, pageMetadata } from "@/lib/seo";
import styles from "./contact.module.css";

export const metadata = pageMetadata({ path: "/contact", title: "Contact", description: seo.contactDescription });

export default function ContactPage() {
  return (
    <>
      <JsonLd schema={contactSchema()} />
      <SiteHeader current="contact" />
      <main className={styles.contact}>
        <h1>Contact</h1>
        <section className={styles.inquiry} aria-label="Collaboration inquiries">
          <p>For bookings and collaborations</p>
          <a className={styles.address} href={`mailto:${site.email}`}>{site.email}</a>
          <CopyEmail email={site.email} buttonClass={styles.copy} statusClass={styles.status} />
          {site.prototype && <p className={styles.sample}>Sample email address for the prototype.</p>}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
