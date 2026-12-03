import type { LibraryDetails } from "./types.ts";

export default {
  docsUrl: "https://chartslibraryui.com/docs",
  repoUrl: "https://github.com/chartslibraryui/chartslibraryui",
  preview: {
    src: "https://chartslibraryui.com/social-card.png",
    alt: "ChartslibraryUI social card: React charts for finance, SaaS and analytics dashboards",
  },
  pricing: {
    model: "freemium",
    summary: "The free charts are MIT and allow commercial use; Pro charts and dashboard blocks need a one-time Individual or Team license.",
    license: "MIT (free charts); commercial license (Pro)",
    source: "https://chartslibraryui.com/pricing",
  },
} satisfies LibraryDetails;
