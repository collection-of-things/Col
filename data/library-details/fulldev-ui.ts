import type { LibraryDetails } from "./types.ts";

export default {
  docsUrl: "https://ui.full.dev/docs/",
  repoUrl: "https://github.com/fulldotdev/ui",
  preview: {
    src: "https://ui.full.dev/og/index.jpg",
    alt: "Fulldev UI official preview",
  },
  pricing: {
    model: "free",
    summary: "All components and blocks are free and open source under MIT.",
    license: "MIT",
    source: "https://github.com/fulldotdev/ui/blob/main/LICENCE",
  },
} satisfies LibraryDetails;
