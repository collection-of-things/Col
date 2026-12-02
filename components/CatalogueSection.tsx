import { ArrowRight } from "lucide-react";
import { Link } from "@/components/Link";
import { componentIndex } from "@/data/components";
import { integrations } from "@/data/integrations";
import { libraries, libraryBySlug } from "@/data/libraries";
import { libraryPreviews } from "@/data/library-previews";
import { LibraryFlowingMenu, type ShelfEntry } from "./LibraryFlowingMenu";
import styles from "./HomePage.module.css";

const componentCount = Object.values(componentIndex).reduce((total, list) => total + list.length, 0);

const inventory = [
  {
    label: "Libraries",
    href: "/libraries",
    count: libraries.length.toLocaleString("en-US"),
    text: "Every entry links to the project's own site, repository, and documentation.",
  },
  {
    label: "Components",
    href: "/components",
    count: componentCount.toLocaleString("en-US"),
    text: "Documented components, checked against the library that ships them.",
  },
  {
    label: "Integrations",
    href: "/integrations",
    count: integrations.length.toLocaleString("en-US"),
    text: "MCP servers and design-tool connectors, with provider setup details.",
  },
  {
    label: "Agents",
    href: "/mcp",
    count: "MCP",
    text: "Col MCP finds and inspects components without leaving the editor.",
  },
] as const;

const popularSearches = ["React", "Animation", "Tailwind", "Components", "Icons", "3D"] as const;

/** Shelf order with the local mark each preview card shows. */
const shelves: readonly ShelfEntry[] = [
  ["21st-dev", "/hero-logos/21st-dev-glow.png"],
  ["shadcn-ui", "/hero-logos/shadcn-glow.png"],
  ["react-bits", "/hero-logos/react-bits-glow.png"],
  ["motion", "/hero-logos/background/motion.png"],
  ["aceternity-ui", "/hero-logos/aceternity-glow.png"],
  ["radix-ui", "/hero-logos/background/radix-ui.png"],
].map(([slug, mark]) => ({ library: libraryBySlug(slug), mark, preview: libraryPreviews[slug]?.src ?? null }));

/**
 * The catalogue: what Col holds, the searches that work, and six shelves to
 * start from. Rows reveal and draw their rules as they scroll into view.
 */
export function CatalogueSection() {
  return (
    <section id="catalogue" className={styles.section} aria-labelledby="catalogue-title">
      <div className={styles.sectionInner}>
        <div className={`${styles.sectionHead} ${styles.reveal}`}>
          <h2 id="catalogue-title">The catalogue</h2>
          <p>A working index of UI libraries, the components inside them, and the integrations that connect them.</p>
        </div>

        <div className={styles.inventory}>
          {inventory.map((item, index) => (
            <Link key={item.label} to={item.href} className={`${styles.inventoryRow} ${styles.revealRow}`}>
              <span className={styles.rowIndex}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.rowLabel}>{item.label}</span>
              <span className={styles.rowDesc}>{item.text}</span>
              <span className={styles.rowCount}>{item.count}</span>
              <ArrowRight className={styles.rowArrow} aria-hidden />
            </Link>
          ))}
        </div>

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

        <div className={styles.shelvesBlock}>
          <div className={`${styles.shelvesHead} ${styles.reveal}`}>
            <h3>In the stacks</h3>
            <Link to="/libraries" className={styles.textLink}>
              All libraries
              <ArrowRight aria-hidden />
            </Link>
          </div>
          <LibraryFlowingMenu entries={shelves} />
        </div>
      </div>
    </section>
  );
}
