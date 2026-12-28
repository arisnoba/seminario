import type { Metadata } from "next";
import { about } from "../data/about.ts";
import { projectHref, site } from "../data/projects.ts";
import { seo } from "../data/seo.ts";
import type { PublicProject } from "./public-project";

export const absoluteUrl = (path: string) => new URL(path, seo.url).href;

const PERSON_ID = absoluteUrl("/#person");
const WEBSITE_ID = absoluteUrl("/#website");

export const projectName = ({ artist, title, year }: PublicProject) => `${artist} — ${title || year}`;

/** Says only what is known: the kind of work and the role are often blank. */
export function projectDescription(project: PublicProject) {
  const name = project.title ? projectName(project) : project.artist;
  const facts = [project.type, project.year].filter(Boolean).join(", ");
  const role = project.role ? ` ${project.role}.` : "";
  return `${name} (${facts}).${role} From the portfolio of ${seo.person.name}, ${seo.person.jobTitle.toLowerCase()}.`;
}

/** Static share image in public/share.png. */
export const SHARE_IMAGE = { url: "/share.png", alt: seo.title, width: 1200, height: 630, type: "image/png" };

type Page = {
  path: string;
  /** Left out on the home page, which uses the site's own title. */
  title?: string;
  description: string;
  image?: { url: string; alt: string; width?: number; height?: number; type?: string };
};

/** Next replaces `openGraph` as a whole on each page, so every page passes through here. */
export function pageMetadata({ path, title, description, image = SHARE_IMAGE }: Page): Metadata {
  const shareTitle = title ? `${title} | ${site.name}` : seo.title;
  return {
    title: title ?? { absolute: seo.title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      alternateLocale: ["ko_KR"],
      title: shareTitle,
      description,
      url: path,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [image] },
  };
}

export function projectMetadata(project: PublicProject): Metadata {
  const { cover, media: [first] } = project;
  const size = first?.width && first.height ? { width: first.width, height: first.height } : {};
  return pageMetadata({
    path: projectHref(project.slug),
    title: projectName(project),
    description: projectDescription(project),
    image: { url: cover.src, alt: cover.alt, ...size },
  });
}

const graph = (...items: object[]) => ({ "@context": "https://schema.org", "@graph": items });

const breadcrumbs = (...pages: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: site.name, path: "/" }, ...pages].map(({ name, path }, index) => ({
    "@type": "ListItem", position: index + 1, name, item: absoluteUrl(path),
  })),
});

function personSchema() {
  const { name, alternateNames, jobTitle, city, country, profiles } = seo.person;
  return {
    "@type": "Person", "@id": PERSON_ID, name, alternateName: alternateNames, jobTitle, description: about.intro, url: absoluteUrl("/about"),
    image: absoluteUrl(about.portrait.src), email: site.email,
    knowsAbout: about.specialties.map((specialty) => specialty.name), sameAs: profiles,
    workLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: city, addressCountry: country } },
  };
}

export function homeSchema() {
  return graph(
    {
      "@type": "WebSite", "@id": WEBSITE_ID, url: absoluteUrl("/"), name: site.name,
      description: seo.description, inLanguage: "en", publisher: { "@id": PERSON_ID },
    },
    personSchema(),
  );
}

export const aboutSchema = () => graph(
  {
    "@type": "ProfilePage", url: absoluteUrl("/about"), name: "About", description: about.intro,
    isPartOf: { "@id": WEBSITE_ID }, mainEntity: { "@id": PERSON_ID },
  },
  personSchema(),
  breadcrumbs({ name: "About", path: "/about" }),
);

/** The stylist is one contributor among a crew, so not named as the creator. */
export function projectSchema(project: PublicProject) {
  const url = absoluteUrl(projectHref(project.slug));
  const photos = project.media.filter(({ kind }) => kind === "image").map(({ src }) => absoluteUrl(src));
  return graph(
    {
      "@type": "CreativeWork", "@id": `${url}#work`, url, name: projectName(project),
      description: projectDescription(project), dateCreated: project.year,
      image: photos.length > 0 ? photos : [absoluteUrl(project.cover.src)],
      contributor: { "@type": "Person", "@id": PERSON_ID, name: seo.person.name, jobTitle: seo.person.jobTitle },
      isPartOf: { "@id": WEBSITE_ID },
      ...(project.type ? { genre: project.type } : {}),
      ...(project.instagramUrl ? { sameAs: project.instagramUrl } : {}),
    },
    breadcrumbs({ name: "Archive", path: "/archive" }, { name: projectName(project), path: projectHref(project.slug) }),
  );
}

export function archiveSchema(projects: PublicProject[]) {
  return graph(
    {
      "@type": "CollectionPage", url: absoluteUrl("/archive"), name: "Archive", description: seo.archiveDescription,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: projects.filter(({ hasPage }) => hasPage).map((project, index) => ({
          "@type": "ListItem", position: index + 1, name: projectName(project), url: absoluteUrl(projectHref(project.slug)),
        })),
      },
    },
    breadcrumbs({ name: "Archive", path: "/archive" }),
  );
}

export const contactSchema = () => graph(
  {
    "@type": "ContactPage", url: absoluteUrl("/contact"), name: "Contact", description: seo.contactDescription,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@type": "Person", "@id": PERSON_ID, name: seo.person.name, email: site.email },
  },
  breadcrumbs({ name: "Contact", path: "/contact" }),
);

/** Names come from pasted captions, so a stray "</script>" must not end the tag. */
export const serializeSchema = (schema: object) => JSON.stringify(schema).replace(/</g, "\\u003c");

const inLink = (text: string) => text.replace(/\s+/g, " ").replace(/[[\]\\]/g, "\\$&");

/** A plain summary for AI assistants (llmstxt.org). */
export function llmsText(projects: PublicProject[]) {
  const line = (project: PublicProject) =>
    `- [${inLink(projectName(project))}](${absoluteUrl(projectHref(project.slug))}): ${[project.type, project.year].filter(Boolean).join(", ")}`;
  return `# ${site.name}

> ${seo.description}

${about.intro}

${about.approach}

## Specialties

${about.specialties.map(({ name, detail }) => `- ${name}: ${detail}`).join("\n")}

## Working together

${about.terms.map(({ label, value }) => `- ${label}: ${value}`).join("\n")}
- Selected artists: ${about.artists.join(", ")}
- Contact: ${site.email}
- Profiles: ${seo.person.profiles.join(", ")}

## Pages

- [Archive](${absoluteUrl("/archive")}): ${seo.archiveDescription}
- [About](${absoluteUrl("/about")}): ${about.intro}
- [Contact](${absoluteUrl("/contact")}): ${seo.contactDescription}

## Work

${projects.filter(({ hasPage }) => hasPage).map(line).join("\n")}
`;
}
