import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "@/components/Link";
import { ArrowUpRight } from "lucide-react";
import type { Library } from "@/data/libraries";
import styles from "./HomePage.module.css";

/** A library with the images and mark the trail can show for it. */
export type ShelfEntry = {
  library: Library;
  /** The library's own website preview; the mark is the fallback. */
  preview: string | null;
  mark: string;
};

/** One floating image: where it spawned and how far the pointer moved after. */
type TrailItem = {
  id: number;
  src: string;
  fallback: string;
  name: string;
  x: number;
  y: number;
  rotate: number;
  driftX: number;
  driftY: number;
};

const MAX_TRAIL = 6;
const SPAWN_DISTANCE = 44;

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The stacks list with a React Bits–style Image Trail (reactbits.dev/animations/
 * image-trail): moving the pointer across the list spawns the library's website
 * preview at the cursor, which drifts with the pointer and fades away. Hovering
 * a row biases the trail toward that library. Fine pointers only.
 */
export function LibraryImageTrail({ entries }: { entries: readonly ShelfEntry[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [trail, setTrail] = useState<TrailItem[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const nextId = useRef(0);
  const activeRef = useRef<number | null>(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // Warm the remote previews so the first trail image is not blank.
  useEffect(() => {
    for (const { preview } of entries) {
      if (!preview) continue;
      const image = new Image();
      image.src = preview;
    }
  }, [entries]);

  function spawn(event: PointerEvent<HTMLDivElement>) {
    const stage = stageRef.current;
    if (!stage || event.pointerType !== "mouse") return;
    const bounds = stage.getBoundingClientRect();
    const point = { x: event.clientX, y: event.clientY };
    const previous = last.current;
    if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) < SPAWN_DISTANCE) return;
    last.current = point;

    const hovered = activeRef.current;
    const entry =
      entries[hovered ?? -1] ??
      entries[Math.floor((point.x - bounds.left) / Math.max(bounds.width, 1) * entries.length)] ??
      entries[0];
    if (!entry) return;

    const item: TrailItem = {
      id: nextId.current++,
      src: entry.preview ?? entry.mark,
      fallback: entry.mark,
      name: entry.library.name,
      // Keep each card fully on screen; the anchor sits above the cursor.
      x: Math.min(Math.max(point.x, 118), window.innerWidth - 118),
      y: Math.min(Math.max(point.y, 150), window.innerHeight - 128),
      rotate: Math.round((Math.random() - 0.5) * 14),
      driftX: previous ? Math.max(-70, Math.min(70, point.x - previous.x)) * 1.6 : 24,
      driftY: previous ? Math.max(-60, Math.min(60, point.y - previous.y)) * 1.6 : -24,
    };
    setTrail((current) => [...current.slice(-(MAX_TRAIL - 1)), item]);
  }

  return (
    <div
      ref={stageRef}
      className={styles.trailStage}
      onPointerMove={spawn}
      onPointerLeave={() => {
        last.current = null;
        setActive(null);
      }}
    >
      <ul className={styles.shelves}>
        {entries.map(({ library }, index) => (
          <li key={library.slug}>
            <Link
              to="/libraries/$slug"
              params={{ slug: library.slug }}
              {...newTab}
              className={styles.shelfLink}
              data-active={active === index ? "true" : undefined}
              onPointerEnter={() => setActive(index)}
            >
              <span className={styles.shelfIndex}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.shelfName}>{library.name}</span>
              <span className={styles.shelfMeta}>{library.category}</span>
              <ArrowUpRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.trailLayer} aria-hidden="true">
        {trail.map((item) => (
          <figure
            key={item.id}
            className={styles.trailItem}
            style={{
              "--x": `${item.x}px`,
              "--y": `${item.y}px`,
              "--rotate": `${item.rotate}deg`,
              "--drift-x": `${item.driftX}px`,
              "--drift-y": `${item.driftY}px`,
            } as CSSProperties}
            onAnimationEnd={() =>
              setTrail((current) => current.filter((candidate) => candidate.id !== item.id))
            }
          >
            <img
              src={item.src}
              alt=""
              loading="eager"
              decoding="async"
              onError={(event) => {
                const image = event.currentTarget;
                if (!image.dataset.fallback) {
                  image.dataset.fallback = "true";
                  image.src = item.fallback;
                }
              }}
            />
            <figcaption>{item.name}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
