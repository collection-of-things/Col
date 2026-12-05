import { solidCatalogs } from "./solid-libraries/catalog.ts";

/**
 * Version and variant compatibility, recorded per library.
 *
 * Three states are distinct and none is inferred:
 * - "supported": checked against the source named in `evidence`.
 * - "unsupported": the project states it does not work.
 * - "unknown": nothing verified; never substituted with a guess.
 *
 * A library with no entry here simply answers "unknown" everywhere, so the
 * matrix grows by contribution without blocking launch. Claims were checked
 * against the linked official sources (peer-dependency metadata and migration
 * guides); see `lib/compatibility.test.mjs` for the labelled tests.
 */

export type SupportStatus = "supported" | "unsupported" | "unknown";

export interface CompatibilityFact {
  /** What is being constrained: a package ("react"), runtime ("node"), or dependency. */
  subject: string;
  /** Human-readable constraint, e.g. ">= 18". Empty when unknown. */
  constraint: string;
  status: SupportStatus;
  /** Official page or package metadata that backs this fact. */
  evidence: string;
}

export interface LibraryCompatibility {
  /** Owning library slug, matching `data/libraries.ts`. */
  slug: string;
  facts: CompatibilityFact[];
}

export const compatibility: LibraryCompatibility[] = [
  ...Object.values(solidCatalogs).map(({ library, compatibility: facts }) => ({ slug: library.slug, facts })),
  {
    slug: "boardui",
    facts: [
      { subject: "react", constraint: "19.2.4 in the published starter; no broader compatibility range verified", status: "supported", evidence: "https://github.com/BoardUI/boardui/blob/ec5c5eb3e29c2441be63b9422cd54f411ef23466/package.json" },
      { subject: "react-dom", constraint: "19.2.4 in the published starter; no broader compatibility range verified", status: "supported", evidence: "https://github.com/BoardUI/boardui/blob/ec5c5eb3e29c2441be63b9422cd54f411ef23466/package.json" },
      { subject: "tailwindcss", constraint: "4", status: "supported", evidence: "https://www.boardui.com/installation" },
    ],
  },
  {
    slug: "quoin-ui",
    facts: [
      { subject: "quoin-ui", constraint: "0.6.0 (prerelease library)", status: "supported", evidence: "https://registry.npmjs.org/quoin-ui/0.6.0" },
      ...["solid-js", "@solidjs/web", "@solidjs/signals"].map(subject => ({
        subject, constraint: "2.0.0-rc.18", status: "supported" as const,
        evidence: "https://registry.npmjs.org/quoin-ui/0.6.0",
      })),
    ],
  },
  {
    slug: "uiarc",
    facts: [
      { subject: "react", constraint: "19", status: "supported", evidence: "https://uiarc.dev/docs/installation#requirements" },
    ],
  },
  { slug: "affectui", facts: [{ subject: "react", constraint: "19", status: "supported", evidence: "https://www.affectui.com/llms.txt" }] },
  { slug: "chartslibraryui", facts: [{ subject: "react", constraint: "18 or 19", status: "supported", evidence: "https://chartslibraryui.com/docs" }] },
  { slug: "accessible-astro-components", facts: [{ subject: "astro", constraint: "5, 6 or 7", status: "supported", evidence: "https://registry.npmjs.org/accessible-astro-components/5.9.0" }] },
  {
    slug: "ant-design",
    facts: [
      {
        subject: "react",
        constraint: ">= 18",
        status: "supported",
        evidence: "https://ant.design/docs/react/migration-v6/",
      },
      {
        subject: "react-dom",
        constraint: ">= 18",
        status: "supported",
        evidence: "https://ant.design/docs/react/migration-v6/",
      },
    ],
  },
  {
    slug: "chakra-ui",
    facts: [
      {
        subject: "react",
        constraint: ">= 18",
        status: "supported",
        evidence: "https://chakra-ui.com/docs/get-started/installation",
      },
      {
        subject: "@emotion/react",
        constraint: ">= 11",
        status: "supported",
        evidence: "https://chakra-ui.com/docs/get-started/installation",
      },
      {
        subject: "node",
        constraint: ">= 20",
        status: "supported",
        evidence: "https://chakra-ui.com/docs/get-started/installation",
      },
    ],
  },
  {
    slug: "heroui",
    facts: [
      {
        subject: "react",
        constraint: ">= 19",
        status: "supported",
        evidence: "https://registry.npmjs.org/@heroui/react",
      },
      {
        subject: "react-dom",
        constraint: ">= 19",
        status: "supported",
        evidence: "https://registry.npmjs.org/@heroui/react",
      },
    ],
  },
  {
    slug: "radix-ui",
    facts: [
      {
        subject: "react",
        constraint: "^16.8 || ^17.0 || ^18.0 || ^19.0",
        status: "supported",
        evidence: "https://registry.npmjs.org/@radix-ui/react-dialog",
      },
      {
        subject: "react-dom",
        constraint: "^16.8 || ^17.0 || ^18.0 || ^19.0",
        status: "supported",
        evidence: "https://registry.npmjs.org/@radix-ui/react-dialog",
      },
    ],
  },
  {
    slug: "mantine",
    facts: [
      {
        subject: "react",
        constraint: "^19.2.0",
        status: "supported",
        evidence: "https://registry.npmjs.org/@mantine/core",
      },
      {
        subject: "react-dom",
        constraint: "^19.2.0",
        status: "supported",
        evidence: "https://registry.npmjs.org/@mantine/core",
      },
    ],
  },
  {
    slug: "kibo-ui",
    facts: [
      {
        subject: "react",
        constraint: ">= 18",
        status: "supported",
        evidence: "https://www.kibo-ui.com/docs/setup",
      },
    ],
  },
  {
    slug: "recharts",
    facts: [
      {
        subject: "react",
        constraint: "^16.8.0 || ^17.0.0 || ^18.0.0 || ^19.0.0",
        status: "supported",
        evidence: "https://registry.npmjs.org/recharts",
      },
      {
        subject: "react-dom",
        constraint: "^16.0.0 || ^17.0.0 || ^18.0.0 || ^19.0.0",
        status: "supported",
        evidence: "https://registry.npmjs.org/recharts",
      },
    ],
  },
  {
    slug: "wensity-ui",
    facts: [
      {
        subject: "react",
        constraint: ">= 18.2",
        status: "supported",
        evidence: "https://ui.wensity.com/docs/installation",
      },
    ],
  },
  {
    slug: "cmdk",
    facts: [
      {
        subject: "react",
        constraint: "^18 || ^19",
        status: "supported",
        evidence: "https://registry.npmjs.org/cmdk",
      },
      {
        subject: "react-dom",
        constraint: "^18 || ^19",
        status: "supported",
        evidence: "https://registry.npmjs.org/cmdk",
      },
    ],
  },
  {
    slug: "kbar",
    facts: [
      {
        subject: "react",
        constraint: "^17 || ^18 || ^19",
        status: "supported",
        evidence: "https://registry.npmjs.org/kbar",
      },
      {
        subject: "react-dom",
        constraint: "^17 || ^18 || ^19",
        status: "supported",
        evidence: "https://registry.npmjs.org/kbar",
      },
    ],
  },
  {
    slug: "tween-ui",
    facts: [
      {
        subject: "react",
        constraint: ">= 19",
        status: "supported",
        evidence: "https://tween-ui.vercel.app/installation/setup-guide",
      },
    ],
  },
  {
    slug: "drawably",
    facts: [
      {
        subject: "react",
        constraint: ">= 18 < 20",
        status: "supported",
        evidence: "https://github.com/danielwh2/drawably/blob/main/package.json",
      },
    ],
  },
];
