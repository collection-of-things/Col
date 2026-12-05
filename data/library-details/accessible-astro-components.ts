import type { LibraryDetails } from "./types.ts";

export default {
  docsUrl: "https://accessible-astro.incluud.dev/components/overview/",
  repoUrl: "https://github.com/incluud/accessible-astro-components",
  preview: {
    src: "https://accessible-astro.incluud.dev/social-preview-image.png",
    alt: "Accessible Astro official preview",
  },
  pricing: {
    model: "free",
    summary: "The components are free and open source under MIT.",
    license: "MIT",
    source: "https://github.com/incluud/accessible-astro-components/blob/main/LICENSE",
  },
} satisfies LibraryDetails;
