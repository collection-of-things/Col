/**
 * The five linked library tiles on the homepage hero. Kept separate from the
 * full library registry so the first homepage paint does not need the catalog.
 * Names duplicate only the accessible labels for those five tiles. `x`/`y`
 * place the tile's centre as a percentage of the stage, `size` is a share of
 * the stage width (capped on very wide panels), and `tilt` is the rotation in
 * degrees.
 */
export const heroOrbitTiles = [
  { slug: "21st-dev", name: "21st.dev", src: "/hero-logos/21st-dev-glow.png", x: 16, y: 22, size: 13, tilt: -8 },
  { slug: "shadcn-ui", name: "shadcn/ui", src: "/hero-logos/shadcn-glow.png", x: 80, y: 19, size: 14, tilt: 10 },
  { slug: "aceternity-ui", name: "Aceternity UI", src: "/hero-logos/aceternity-glow.png", x: 88, y: 59, size: 17, tilt: 12 },
  { slug: "motion", name: "Motion", src: "/hero-logos/background/motion.png", x: 74, y: 82, size: 12, tilt: -10 },
  { slug: "react-bits", name: "React Bits", src: "/hero-logos/react-bits-glow.png", x: 15, y: 74, size: 21, tilt: 4 },
] as const;
