import { SiteFooter, SiteHeader } from "@/components/chrome";
import { CoverGallery } from "@/components/cover-gallery";
import { JsonLd } from "@/components/json-ld";
import { site } from "@/data/projects";
import { seo } from "@/data/seo";
import { toHomeCover } from "@/lib/public-project";
import { homeSchema, pageMetadata } from "@/lib/seo";
import { getPublicProjects } from "@/lib/server/public-content";

export const metadata = pageMetadata({ path: "/", description: seo.description });

export default async function Home() {
  const projects = (await getPublicProjects()).filter(({ hasPage }) => hasPage).map(toHomeCover);
  return (
    <>
      <JsonLd schema={homeSchema()} />
      <SiteHeader home />
      <main><CoverGallery projects={projects} repeats={site.prototype ? site.coverPreviewRepeats : 1} /></main>
      <SiteFooter />
    </>
  );
}
