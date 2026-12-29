import { SiteFooter, SiteHeader } from "@/components/chrome";
import { InstagramIcon, MailIcon } from "@/components/contact-icons";
import { JsonLd } from "@/components/json-ld";
import { site } from "@/data/projects";
import { seo } from "@/data/seo";
import { instagramUrl } from "@/lib/credits";
import { contactSchema, pageMetadata } from "@/lib/seo";
import styles from "./contact.module.css";

export const metadata = pageMetadata({ path: "/contact", title: "Contact", description: seo.contactDescription });

export default function ContactPage() {
  return (
    <>
      <JsonLd schema={contactSchema()} />
      <SiteHeader current="contact" />
      <main className={styles.contact}>
        <h1>For bookings and collaborations</h1>
        <address className={styles.links}>
          <a href={`mailto:${site.email}`} target="_blank" rel="noreferrer" aria-label={`Email ${site.email} (opens in a new window)`}>
            <MailIcon className={styles.icon} />{site.email}
          </a>
          <a href={instagramUrl(site.instagram)} target="_blank" rel="noreferrer" aria-label={`Instagram @${site.instagram} (opens in a new window)`}>
            <InstagramIcon className={`${styles.icon} ${styles.square}`} />@{site.instagram}
          </a>
        </address>
      </main>
      <SiteFooter />
    </>
  );
}
