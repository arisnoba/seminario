import { SiteFooter, SiteHeader } from "@/components/chrome";
import { JsonLd } from "@/components/json-ld";
import { Portrait } from "@/components/portrait";
import { about } from "@/data/about";
import { frequentClients } from "@/lib/public-project";
import { aboutSchema, pageMetadata } from "@/lib/seo";
import { getPublicProjects } from "@/lib/server/public-content";
import styles from "./about.module.css";

export const metadata = pageMetadata({ path: "/about", title: "About", description: about.intro });

export default async function AboutPage() {
  const clients = frequentClients(await getPublicProjects());
  return (
    <>
      <JsonLd schema={aboutSchema()} />
      <SiteHeader current="about" />
      <main className={styles.about}>
        <h1>About</h1>
        <div className={styles.layout}>
          <div className={styles.portrait}>
            <Portrait photo={about.portrait} sizes="(max-width: 860px) 100vw, 31vw" quality={85} priority natural />
          </div>
          <div className={styles.text}>
            <p className={styles.intro}>{about.intro}</p>
            <p className={styles.approach} lang="ko">{about.introKo}</p>
            <section>
              <h2>Specialties</h2>
              <ul className={styles.specialties}>
                {about.specialties.map(({ name, detail }) => (
                  <li key={name}>
                    <h3>{name}</h3>
                    <p>{detail}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2>Approach</h2>
              <p className={styles.approach}>{about.approach}</p>
            </section>
            <section>
              <h2>Working together</h2>
              <dl className={styles.terms}>
                {about.terms.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </section>
            <section>
              <h2>Selected artists</h2>
              <ul className={styles.names}>
                {about.artists.map((artist) => <li key={artist}>{artist}</li>)}
              </ul>
            </section>
            {clients.length > 0 && (
              <section>
                <h2>Selected clients</h2>
                <ul className={styles.names}>
                  {clients.map((client) => <li key={client}>{client}</li>)}
                </ul>
              </section>
            )}
            <a className={styles.contact} href="/contact">Tell me about your project</a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
