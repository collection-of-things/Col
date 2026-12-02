import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/components/Link";
import { componentIndex } from "@/data/components";
import { integrations } from "@/data/integrations";
import { libraries, libraryBySlug } from "@/data/libraries";
import { LibraryLogo } from "./LibraryLogo";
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

const shelfSlugs = ["21st-dev", "shadcn-ui", "react-bits", "motion", "aceternity-ui", "radix-ui"] as const;
const shelves = shelfSlugs.map(libraryBySlug);

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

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
            <Link key={item.label} to={item.href} className={`${styles.inventoryRow} ${styles.revealRow}`} data-row={index}>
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
          <ul className={styles.shelves}>
            {shelves.map((library) => (
              <li key={library.slug} className={styles.revealRow}>
                <Link
                  to="/libraries/$slug"
                  params={{ slug: library.slug }}
                  {...newTab}
                  className={styles.shelfLink}
                >
                  <LibraryLogo url={library.url} name={library.name} size={26} />
                  <span className={styles.shelfName}>{library.name}</span>
                  <span className={styles.shelfMeta}>{library.category}</span>
                  <ArrowUpRight aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
