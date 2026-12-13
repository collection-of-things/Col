import type { LibraryDetails } from "./types.ts";

export default {
  docsUrl: "https://ui.bejamas.com/docs/introduction",
  repoUrl: "https://github.com/bejamas/ui",
  preview: {
    src: "https://ui.bejamas.com/og-default.png",
    alt: "bejamas/ui official preview",
  },
  pricing: {
    model: "free",
    summary: "The components and CLI are free and open source under MIT.",
    license: "MIT",
    source: "https://github.com/bejamas/ui/blob/main/LICENSE",
  },
} satisfies LibraryDetails;
