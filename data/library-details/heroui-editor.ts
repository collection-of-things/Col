import type { LibraryDetails } from "./types";

export default {
  docsUrl: "https://heroui-editor.tszones.com/docs/introduction",
  repoUrl: "https://github.com/tszones/heroui-editor",
  preview: {
    src: "https://heroui-editor.tszones.com/share/home-en.png",
    alt: "HeroUI Editor homepage preview image",
  },
  pricing: {
    model: "freemium",
    summary: "The core editor is free under the MIT license; Pro costs $29 per developer as a one-time purchase and adds databases, built-in comment panels, version history, and Word and PDF export.",
    license: "MIT",
    source: "https://heroui-editor.tszones.com/pro",
  },
} satisfies LibraryDetails;
