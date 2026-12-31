import { Fragment, type CSSProperties } from "react";
import { Image } from "@/components/Image";
import { Link } from "@/components/Link";
import { ArrowRight, Star } from "lucide-react";
import { heroOrbitTiles } from "@/data/hero-tiles";
import { sponsors } from "@/data/sponsors";
import { repo } from "@/lib/repo";
import { HeroSearch } from "./HeroSearch";
import { RollText } from "./RollText";
import styles from "./HomePage.module.css";

/** Out-of-focus tiles that give the orbit some depth. Decorative only. */
const distantTiles = [
  { slug: "gsap", x: 6, y: 44, size: 5, tilt: 14 },
  { slug: "radix-ui", x: 96, y: 36, size: 4, tilt: -12 },
  { slug: "base-ui", x: 42, y: 90, size: 5, tilt: 8 },
  { slug: "mantine", x: 58, y: 8, size: 3.5, tilt: -6 },
] as const;

/** Headline lines, split into words so each one can blur in on its own (after React Bits' Blur Text). `order` staggers them. */
const headlineLines = [
  ["The", "libraries", "that", "developers", "love,"],
  ["all", "in", "one", "place"],
];
const headline = headlineLines.map((line, lineIndex) => {
  const start = headlineLines.slice(0, lineIndex).flat().length;
  return line.map((word, wordIndex) => ({ word, order: start + wordIndex }));
});

type TilePlacement = { x: number; y: number; size: number; tilt: number };

/**
 * CSS variables for one tile. `order` staggers the entrance; `depth` is how far
 * (px) the tile follows the pointer, negative to drift the other way.
 */
function tileStyle({ x, y, size, tilt }: TilePlacement, order: number, depth: number) {
  return {
    "--x": `${x}%`,
    "--y": `${y}%`,
    "--size": `min(${size}cqi, ${size * 15}px)`,
    "--tilt": `${tilt}deg`,
    "--order": order,
    "--depth": `${depth}px`,
  } as CSSProperties;
}

/** The hero's scenery: orbit line, out-of-focus tiles, and the library tiles (each opens its library page). Stays on screen behind every scene. */
export function HeroBackdrop() {
  return (
    <>
      <div className={styles.orbit} aria-hidden />
      {distantTiles.map((tile, index) => (
        <Image key={tile.slug} src={`/hero-logos/background/${tile.slug}.png`} alt="" width={96} height={96} className={styles.distantTile} style={tileStyle(tile, index, tile.size * -2)} aria-hidden />
      ))}
      {heroOrbitTiles.map(({ slug, name, src, ...placement }, index) => (
        <Link key={slug} to="/libraries/$slug" params={{ slug }} target="_blank" rel="noopener noreferrer" aria-label={name} className={styles.tile} data-hero-inert="" style={tileStyle(placement, index, placement.size * 2)}>
          <Image src={src} alt="" width={320} height={320} sizes="20vw" loading="eager" />
        </Link>
      ))}
    </>
  );
}

/** The hero's copy: headline (words blur in one by one), subtitle, library search, the two calls to action, and the sponsors line. */
export function HeroCopy() {
  return (
    <section className={styles.heroCopy} aria-labelledby="home-title">
      <h1 id="home-title">
        {headline.map((line, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {line.map(({ word, order }, wordIndex) => (
              <Fragment key={order}>
                {wordIndex > 0 && " "}
                <span className={styles.word} style={{ "--word": order } as CSSProperties}>{word}</span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </h1>
      <p>Discover UI libraries, components, and tools by stack and use case.</p>
      <HeroSearch />
      <div className={styles.actions} data-hero-inert="">
        <Link to="/libraries" className={styles.button}>
          <RollText>Browse libraries</RollText>
          <span className={styles.arrowSwap} aria-hidden><ArrowRight /><ArrowRight /></span>
        </Link>
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className={styles.starLink}>
          <Star aria-hidden />
          <RollText>Star on GitHub</RollText>
        </a>
      </div>
      {sponsors.length > 0 && (
        <p className={styles.sponsors} data-hero-inert="">
          <span>Sponsored by</span>
          {sponsors.map(({ name, url, tier, logo }) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer">
              <Image src={logo} alt="" width={128} height={128} className={styles.sponsorMark} />
              <span className={styles.sponsorName}>{name}</span>
              <span className={styles.sponsorTier}>· {tier}</span>
            </a>
          ))}
        </p>
      )}
    </section>
  );
}
