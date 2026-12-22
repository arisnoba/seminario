import { SiteFooter, SiteHeader } from "@/components/chrome";
import { CoverGallery } from "@/components/cover-gallery";
import { site } from "@/data/projects";
import { getPublicProjects } from "@/lib/server/public-content";

export default async function Home() {
  const projects = (await getPublicProjects()).filter(({ hasPage }) => hasPage);
  return (
    <>
      <SiteHeader home />
      <main><CoverGallery projects={projects} repeats={site.prototype ? site.coverPreviewRepeats : 1} /></main>
      <SiteFooter />
    </>
  );
}
