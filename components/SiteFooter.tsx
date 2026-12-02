import type { MouseEvent } from "react";
import { Image } from "@/components/Image";
import { Link } from "@/components/Link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { repo, repoFile } from "@/lib/repo";
import packageJson from "../package.json";
import { BayerField } from "./BayerField";
import styles from "./HomePage.module.css";

const catalogueLinks = [
  ["Libraries", "/libraries"],
  ["Components", "/components"],
  ["Integrations", "/integrations"],
  ["MCP", "/mcp"],
] as const;

const externalLinks = [
  ["GitHub", repo.url],
  ["Issues", repo.issues],
  ["Contribute", repo.newIssue],
] as const;

/** Scrolls the frame's panel, which is the page's scroll container, back to the top. */
function backToTop(event: MouseEvent<HTMLButtonElement>) {
  const panel = event.currentTarget.closest(".app-frame-panel");
  if (panel) panel.scrollTo({ top: 0, behavior: "smooth" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Closing footer: the brand and its one-line promise beside three link columns,
 * then a base row with the licence, version, award, and a way back to the top.
 * Also used on the 404 page, outside the dark landing wrapper.
 */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerLead}>
          <Link to="/" className={styles.footerBrand} aria-label="Col home">
            <Image src="/brand/col-mark.svg" alt="" width={22} height={22} />
            Col
          </Link>
          <p className={styles.footerStatement}>Every listing points to the project that owns the code.</p>
        </div>

        <nav className={styles.footerColumns} aria-label="Footer">
          <div className={styles.footerColumn}>
            <h3>Catalogue</h3>
            <ul>
              {catalogueLinks.map(([label, href]) => (
                <li key={href}><Link to={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
          <div className={styles.footerColumn}>
            <h3>Project</h3>
            <ul>
              <li><Link to="/docs">Docs</Link></li>
              <li><Link to="/contributors">Contributors</Link></li>
              <li><Link to="/sponsors">Sponsors</Link></li>
              <li><Link to="/" hash="roadmap">Roadmap</Link></li>
            </ul>
          </div>
          <div className={styles.footerColumn}>
            <h3>Elsewhere</h3>
            <ul>
              {externalLinks.map(([label, href]) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                    <ArrowUpRight aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className={styles.footerBase}>
        <span className={styles.footerLegal}>
          © {new Date().getFullYear()} Screen ·{" "}
          <a href={repoFile("LICENSE")} target="_blank" rel="noopener noreferrer">MIT license</a>
        </span>
        <span className={styles.footerVersion}>v{packageJson.version}</span>
        <a href="https://www.dotstore.io/launches/2026-w41/col" target="_blank" rel="noopener noreferrer" className={styles.productBadge}>
          <Image src="/badges/dotstore-award-dark.svg" alt="Col on dotstore" width={250} height={56} className={styles.badgeDark} />
          <Image src="/badges/dotstore-award-light.svg" alt="Col on dotstore" width={250} height={56} className={styles.badgeLight} />
        </a>
        <button type="button" className={styles.footerTop} onClick={backToTop}>
          Back to top
          <ArrowUp aria-hidden />
        </button>
      </div>

      <div className={styles.footerClose} aria-hidden>
        <BayerField id="footer-bayer" className={styles.footerDither} />
        <p className={styles.footerWordmark}>Col</p>
      </div>
    </footer>
  );
}
