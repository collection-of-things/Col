import { Link } from "@/components/Link";
import { ArrowRight, ArrowUpRight, Heart, Search } from "lucide-react";
import type { Library } from "@/data/libraries";
import { hostname } from "@/lib/utils";
import { LibraryLogo } from "./LibraryLogo";
import styles from "./HomePage.module.css";

/** Small serialized catalog facts the homepage needs, supplied by the route loader. */
export interface HomeDetailsMetadata {
  libraryCount: number;
  categoryCount: number;
  stackCount: number;
  featuredLibraries: readonly Pick<Library, "slug" | "name" | "category" | "url">[];
  installGuidesDocs: string;
}

const popularSearches = ["React", "Animation", "Tailwind", "Components", "Icons", "3D"] as const;

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The three jobs Col MCP supports for a coding agent, in order. */
const mcpSteps = [
  { title: "Find a fit", text: "Compare components across libraries for your stack." },
  { title: "Inspect it", text: "Check previews, compatibility, and known gaps." },
  { title: "Implement it", text: "Your agent adds it to the project from the sources." },
] as const;

/**
 * Homepage "Details" bento: six tiles in a responsive grid. Search and Col MCP
 * span columns on wider screens. Each pairs
 * a short description with a real way in: search shortcuts, directory counts,
 * featured libraries, an official install guide, the saved list, and MCP setup.
 * Components and integrations have their own entry points within those tiles.
 */
export function WhatsInsideSection({ details }: { details: HomeDetailsMetadata }) {
  const stats = [
    { value: details.libraryCount, label: "libraries" },
    { value: details.categoryCount, label: "categories" },
    { value: details.stackCount, label: "stacks" },
  ] as const;

  return (
    <section className={styles.section} aria-labelledby="details-title">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="details-title">Details</h2>
          <p>Find libraries, preview components, and follow official setup docs.</p>
        </div>
      </div>
      <div className={styles.bento}>
        <article className={`${styles.cell} ${styles.cellWide}`}>
          <h3><Link to="/libraries" className={styles.cellTitle}>Libraries and components <ArrowRight aria-hidden /></Link></h3>
          <p>Filter libraries by category, stack, or use case. Search components and select a match to view its official demo and docs.</p>
          <div className={styles.cellFoot}>
            <Link to="/libraries" className={styles.searchField}>
              <Search aria-hidden />
              <span>Search libraries</span>
            </Link>
            <Link to="/components" className={styles.searchField}>
              <Search aria-hidden />
              <span>Search components and view demos</span>
            </Link>
            <nav className={styles.chips} aria-label="Popular library searches">
              {popularSearches.map((query) => (
                query === "Components"
                  ? <Link key={query} to="/components">{query}</Link>
                  : <Link key={query} to="/libraries" search={{ q: query }}>{query}</Link>
              ))}
            </nav>
          </div>
        </article>

        <article className={styles.cell}>
          <h3><Link to="/libraries" className={styles.cellTitle}>The directory <ArrowRight aria-hidden /></Link></h3>
          <dl className={styles.stats}>
            {stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <article className={styles.cell}>
          <h3><Link to="/libraries/$slug" params={{ slug: "shadcn-ui" }} {...newTab} className={styles.cellTitle}>Official sources <ArrowUpRight aria-hidden /></Link></h3>
          <p>Go straight to each library&apos;s website, documentation, and repository.</p>
          <ul className={`${styles.cellFoot} ${styles.featured}`}>
            {details.featuredLibraries.map((library) => (
              <li key={library.slug}>
                <Link to="/libraries/$slug" params={{ slug: library.slug }} {...newTab} className={styles.libraryLink}>
                  <LibraryLogo url={library.url} name={library.name} size={28} />
                  <span><strong>{library.name}</strong><span>{library.category}</span></span>
                  <ArrowUpRight aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </article>

        <article className={styles.cell}>
          <h3><Link to="/libraries/$slug" params={{ slug: "react-bits" }} {...newTab} className={styles.cellTitle}>Official install guides <ArrowUpRight aria-hidden /></Link></h3>
          <p>Col keeps no install commands of its own. Every listing points at the library&apos;s current setup docs.</p>
          <a href={details.installGuidesDocs} {...newTab} className={`${styles.cellFoot} ${styles.command}`}>{hostname(details.installGuidesDocs)}</a>
        </article>

        <article className={styles.cell}>
          <h3><Link to="/libraries" className={styles.cellTitle}>Save for later <ArrowRight aria-hidden /></Link></h3>
          <p>Keep useful libraries saved in your browser while you compare options.</p>
          <span className={`${styles.cellFoot} ${styles.cellIcon}`} aria-hidden><Heart /></span>
        </article>

        <article className={`${styles.cell} ${styles.cellFull}`}>
          <div className={styles.mcpCopy}>
            <h3>
              <Link to="/mcp" className={styles.cellTitle}>Col MCP <ArrowRight aria-hidden /></Link>
            </h3>
            <p>Search libraries and verified components with your coding agent, with previews where available.</p>
            <Link to="/integrations" className={styles.cellTitle}>MCP servers and connectors <ArrowRight aria-hidden /></Link>
          </div>
          <ol className={styles.flow}>
            {mcpSteps.map(({ title, text }, index) => (
              <li key={title}>
                <span className={styles.flowIndex}>{index + 1}</span>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </article>
      </div>
    </section>
  );
}
