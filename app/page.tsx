import { SiteFooter, SiteHeader } from "@/components/chrome";
import { CoverGallery } from "@/components/cover-gallery";
import { projects, site } from "@/data/projects";

export default function Home() {
  const featured = projects.filter((project) => project.featured);
  return (
    <>
      <SiteHeader home />
      <main><CoverGallery projects={featured} repeats={site.prototype ? site.coverPreviewRepeats : 1} /></main>
      <SiteFooter />
    </>
  );
}
