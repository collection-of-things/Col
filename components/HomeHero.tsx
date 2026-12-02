import { ArrowDown, ArrowRight } from "lucide-react";
import { Image } from "@/components/Image";
import { Link } from "@/components/Link";
import { componentIndex } from "@/data/components";
import { integrations } from "@/data/integrations";
import { libraries } from "@/data/libraries";
import { sponsors } from "@/data/sponsors";
import styles from "./HomePage.module.css";

/** The ordered-dither matrix behind the hero and the engraving. */
const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
] as const;

const componentCount = Object.values(componentIndex).reduce((total, list) => total + list.length, 0);
const counts = `${libraries.length} libraries · ${componentCount.toLocaleString("en-US")} components · ${integrations.length} integrations`;

/** An 8×8 Bayer dot field, drawn once and repeated behind the hero. */
function BayerField() {
  return (
    <svg className={styles.ditherField} aria-hidden="true">
      <defs>
        <pattern id="home-bayer-8" width="64" height="64" patternUnits="userSpaceOnUse">
          {BAYER_8.flatMap((row, y) =>
            row.map((value, x) => (
              <rect key={`${x}-${y}`} x={x * 8} y={y * 8} width="8" height="8" fill="currentColor" opacity={value / 63} />
            )),
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#home-bayer-8)" />
    </svg>
  );
}

/**
 * The boxed hero: a Bayer-dithered engraving of the Library of Alexandria, the
 * catalogue line, and the two ways in. Kept dark in both themes so the
 * engraving reads as a plate.
 */
export function HomeHero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.heroCard}>
        <BayerField />
        <div className={styles.heroGlow} aria-hidden />
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <h1 id="home-title">A library of <em>libraries.</em></h1>
            <p className={styles.heroLead}>
              Col indexes UI libraries and the components inside them, so the right piece and its official source sit in one place.
            </p>
            <div className={styles.heroActions}>
              <Link to="/libraries" className={styles.primaryButton}>
                Browse the library
                <ArrowRight aria-hidden />
              </Link>
              <a href="#what-we-have" className={styles.secondaryButton}>
                See what we have
                <ArrowDown aria-hidden />
              </a>
            </div>
            <p className={styles.heroCounts}>{counts}</p>
            {sponsors.length > 0 && (
              <p className={styles.heroSponsors}>
                <span>Sponsored by</span>
                {sponsors.map((sponsor) => (
                  <a key={sponsor.name} href={sponsor.url} target="_blank" rel="noopener noreferrer">
                    <Image src={sponsor.logo} alt="" width={22} height={22} />
                    <span>{sponsor.name} · {sponsor.tier}</span>
                  </a>
                ))}
              </p>
            )}
          </div>
          <figure className={styles.heroFigure}>
            <div className={styles.heroArch}>
              <Image
                src="/images/library-of-alexandria-dither.webp"
                alt="Engraving of scholars reading scrolls in the Library of Alexandria"
                width={380}
                height={470}
                unoptimized
                priority
              />
            </div>
            <figcaption>Library of Alexandria, after O. Von Corven.</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
