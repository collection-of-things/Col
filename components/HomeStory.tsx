import { HomeHero } from "./HomeHero";
import { RoadmapSection } from "./RoadmapSection";
import { SiteFooter } from "./SiteFooter";
import { CatalogueSection } from "./CatalogueSection";
import type { Roadmap } from "@/lib/roadmap";

/** The homepage scroll story: the hero, the catalogue, and what comes next. */
export function HomeStory({ roadmap }: { roadmap: Roadmap | null }) {
  return (
    <>
      <HomeHero />
      <CatalogueSection />
      <RoadmapSection roadmap={roadmap} />
      <SiteFooter />
    </>
  );
}
