import { ArrowDown, ArrowRight } from "lucide-react";
import { DitherImage } from "dither-kit";
import { Image } from "@/components/Image";
import { Link } from "@/components/Link";
import { componentIndex } from "@/data/components";
import { integrations } from "@/data/integrations";
import { libraries } from "@/data/libraries";
import { sponsors } from "@/data/sponsors";
import styles from "./HomePage.module.css";

const componentCount = Object.values(componentIndex).reduce((total, list) => total + list.length, 0);
const counts = [
  `${libraries.length} libraries`,
  `${componentCount.toLocaleString("en-US")} components`,
  `${integrations.length} integrations`,
] as const;

/**
 * The landing hero: a full-bleed Bayer-dithered engraving of the Library of
 * Alexandria, faded into the page colour at the bottom so the copy sits on
 * solid dark ground. The plate stays dark in both themes.
 */
export function HomeHero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.heroCard}>
        {/* The same engraving behind the canvas, so the plate is never an empty
            card while the source loads or if the canvas cannot paint. */}
        <img
          className={styles.heroPlate}
          src="/images/library-of-alexandria-source.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
        />
        {/* dither-kit paints the engraving's own pixels through an ordered-dither
            matrix on a canvas, so the grain follows the artwork instead of a
            pre-rendered plate. */}
        <DitherImage
          src="/images/library-of-alexandria-source.webp"
          alt=""
          cell={3}
          focusY={0.28}
          maxCols={520}
          maxRows={300}
          className={styles.heroDitherLayer}
        />
        <div className={styles.heroSheen} aria-hidden />
        <div className={styles.heroFade} aria-hidden />

        <div className={styles.heroInner}>
          <h1 id="home-title">A library of <em>libraries.</em></h1>
          <p className={styles.heroLead}>
            Col indexes UI libraries and the components inside them, so the right piece and its official source sit in one place.
          </p>
          <div className={styles.heroActions}>
            <Link to="/libraries" className={styles.primaryButton}>
              Browse the library
              <ArrowRight aria-hidden />
            </Link>
            <a href="#catalogue" className={styles.secondaryButton}>
              <span className={styles.secondaryLabel}>See the catalogue</span>
              <ArrowDown aria-hidden />
            </a>
          </div>
          <div className={styles.heroMeta}>
            <p className={styles.heroCounts}>
              {counts.map((count, index) => (
                <span key={count}>
                  {index > 0 && <span className={styles.countDivider} aria-hidden>·</span>}
                  {count}
                </span>
              ))}
            </p>
            {sponsors.length > 0 && (
              <p className={styles.heroSponsors}>
                <span>Sponsored by</span>
                {sponsors.map((sponsor) => (
                  <a key={sponsor.name} href={sponsor.url} target="_blank" rel="noopener noreferrer">
                    <Image src={sponsor.logo} alt="" width={18} height={18} />
                    <span>{sponsor.name} · {sponsor.tier}</span>
                  </a>
                ))}
              </p>
            )}
          </div>
        </div>

        <p className={styles.heroCredit}>Library of Alexandria, after O. Von Corven</p>
      </div>
    </section>
  );
}
