import { ArrowRight } from "lucide-react";
import { Link } from "@/components/Link";
import { componentIndex } from "@/data/components";
import { CLIENTS, integrations } from "@/data/integrations";
import { libraries, libraryBySlug } from "@/data/libraries";
import { libraryPreviews } from "@/data/library-previews";
import { FlowingMenu, type FlowPart } from "./FlowingMenu";
import styles from "./HomePage.module.css";

const componentCount = Object.values(componentIndex).reduce((total, list) => total + list.length, 0);

/** Featured libraries with the local mark used when a website preview fails. */
const featured = [
  ["21st-dev", "/hero-logos/21st-dev-glow.png"],
  ["shadcn-ui", "/hero-logos/shadcn-glow.png"],
  ["react-bits", "/hero-logos/react-bits-glow.png"],
  ["motion", "/hero-logos/background/motion.png"],
  ["aceternity-ui", "/hero-logos/aceternity-glow.png"],
  ["radix-ui", "/hero-logos/background/radix-ui.png"],
] as const;

const previewOf = (slug: string) => libraryPreviews[slug]?.src ?? null;

const libraryFlow: FlowPart[] = featured.map(([slug, mark]) => ({
  label: libraryBySlug(slug).name,
  image: previewOf(slug) ?? mark,
  fallback: mark,
}));

// Two components from each featured library that lists any, over that library's preview.
const componentFlow: FlowPart[] = featured.flatMap(([slug, mark]) =>
  (componentIndex[slug] ?? []).slice(0, 2).map((component) => ({
    label: component.name,
    image: previewOf(slug) ?? mark,
    fallback: mark,
  })),
);

const integrationFlow: FlowPart[] = integrations.slice(0, 8).map((integration) => ({
  label: integration.name,
  image: integration.library ? previewOf(integration.library) : null,
}));

const agentFlow: FlowPart[] = CLIENTS.map((client) => ({ label: client }));

const inventory = [
  {
    label: "Libraries",
    href: "/libraries",
    count: libraries.length.toLocaleString("en-US"),
    text: "Every entry links to the project's own site, repository, and documentation.",
    flow: libraryFlow,
  },
  {
    label: "Components",
    href: "/components",
    count: componentCount.toLocaleString("en-US"),
    text: "Documented components, checked against the library that ships them.",
    flow: componentFlow,
  },
  {
    label: "Integrations",
    href: "/integrations",
    count: integrations.length.toLocaleString("en-US"),
    text: "MCP servers and design-tool connectors, with provider setup details.",
    flow: integrationFlow,
  },
  {
    label: "Agents",
    href: "/mcp",
    count: "MCP",
    text: "Col MCP finds and inspects components without leaving the editor.",
    flow: agentFlow,
  },
] as const;

const popularSearches = ["React", "Animation", "Tailwind", "Components", "Icons", "3D"] as const;

/**
 * The catalogue: what Col holds and the searches that work. The inventory rows
 * are a Flowing Menu, and reveal and draw their rules as they scroll into view.
 */
export function CatalogueSection() {
  return (
    <section id="catalogue" className={styles.section} aria-labelledby="catalogue-title">
      <div className={styles.sectionInner}>
        <div className={`${styles.sectionHead} ${styles.reveal}`}>
          <h2 id="catalogue-title">The catalogue</h2>
          <p>A working index of UI libraries, the components inside them, and the integrations that connect them.</p>
        </div>

        <FlowingMenu
          className={styles.inventory}
          rows={inventory.map((item, index) => ({
            key: item.label,
            flow: item.flow,
            content: (
              <Link to={item.href} className={`${styles.inventoryRow} ${styles.revealRow}`}>
                <span className={styles.rowIndex}>{String(index + 1).padStart(2, "0")}</span>
                <span className={styles.rowLabel}>{item.label}</span>
                <span className={styles.rowDesc}>{item.text}</span>
                <span className={styles.rowCount}>{item.count}</span>
                <ArrowRight className={styles.rowArrow} aria-hidden />
              </Link>
            ),
          }))}
        />

        <div className={`${styles.searches} ${styles.reveal}`}>
          <span>Popular searches</span>
          <nav aria-label="Popular searches">
            {popularSearches.map((query) =>
              query === "Components" ? (
                <Link key={query} to="/components">{query}</Link>
              ) : (
                <Link key={query} to="/libraries" search={{ q: query }}>{query}</Link>
              ),
            )}
          </nav>
        </div>
      </div>
    </section>
  );
}
