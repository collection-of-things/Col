import { HomeHero } from "./HomeHero";
import { RoadmapSection } from "./RoadmapSection";
import { SiteFooter } from "./SiteFooter";
import { WhatsInsideSection } from "./WhatsInsideSection";
import type { Roadmap } from "@/lib/roadmap";

/** The homepage scroll story: the hero, what the catalogue holds, and what comes next. */
export function HomeStory({ roadmap }: { roadmap: Roadmap | null }) {
  return (
    <>
      <HomeHero />
      <WhatsInsideSection />
      <RoadmapSection roadmap={roadmap} />
      <SiteFooter />
    </>
  );
}
