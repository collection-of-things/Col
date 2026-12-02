import { HomeHero } from "./HomeHero";
import { RoadmapSection } from "./RoadmapSection";
import { SiteFooter } from "./SiteFooter";
import { WhatWeDoSection } from "./WhatWeDoSection";
import { WhatsInsideSection } from "./WhatsInsideSection";
import type { Roadmap } from "@/lib/roadmap";

/** The homepage scroll story: the hero, what the catalogue holds, how it is kept, and what comes next. */
export function HomeStory({ roadmap }: { roadmap: Roadmap | null }) {
  return (
    <>
      <HomeHero />
      <WhatsInsideSection />
      <WhatWeDoSection />
      <RoadmapSection roadmap={roadmap} />
      <SiteFooter />
    </>
  );
}
