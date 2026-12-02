import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Image } from "@/components/Image";
import { Link } from "@/components/Link";
import { ArrowUpRight } from "lucide-react";
import type { Library } from "@/data/libraries";
import styles from "./HomePage.module.css";

/** A library plus the local mark shown in the preview card. */
export type ShelfEntry = {
  library: Library;
  mark: string;
};

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The stacks list with a pointer-following preview card. Hovering a row floats
 * the library's mark and category beside the cursor; the card only exists on
 * fine pointers, and reduced motion swaps the fade for an instant swap.
 */
export function LibraryHoverPreview({ entries }: { entries: readonly ShelfEntry[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 188, height: 250 });
  const cardRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const pending = useRef({ x: 0, y: 0 });

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([record]) => {
      setSize({ width: record.contentRect.width, height: record.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Follow the pointer on the next frame, so movement stays off the event path.
  function track(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    pending.current = { x: event.clientX, y: event.clientY };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      setPosition(pending.current);
    });
  }

  const entry = active === null ? null : entries[active];

  // Keep the card inside the viewport: flip above the cursor near the bottom
  // edge and pull it in near the right edge.
  const offset = 18;
  const viewport = typeof window === "undefined" ? null : { width: window.innerWidth, height: window.innerHeight };
  const fitsBelow = !viewport || position.y + offset + size.height < viewport.height - 8;
  const left = viewport ? Math.min(position.x + offset, viewport.width - size.width - 8) : position.x + offset;
  const top = fitsBelow ? position.y + offset : position.y - size.height - offset;

  return (
    <div className={styles.shelfStage} onPointerMove={track} onPointerLeave={() => setActive(null)}>
      <ul className={styles.shelves}>
        {entries.map(({ library }, index) => (
          <li key={library.slug}>
            <Link
              to="/libraries/$slug"
              params={{ slug: library.slug }}
              {...newTab}
              className={styles.shelfLink}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
            >
              <span className={styles.shelfIndex}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.shelfName}>{library.name}</span>
              <span className={styles.shelfMeta}>{library.category}</span>
              <ArrowUpRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <div
        ref={cardRef}
        className={styles.cursorPreview}
        data-visible={entry ? "true" : "false"}
        style={{ transform: `translate3d(${Math.max(8, left)}px, ${Math.max(8, top)}px, 0)` }}
        aria-hidden="true"
      >
        {entry && (
          <>
            <div className={styles.cursorPreviewMedia}>
              <Image src={entry.mark} alt="" width={168} height={168} unoptimized />
            </div>
            <p className={styles.cursorPreviewName}>{entry.library.name}</p>
            <p className={styles.cursorPreviewMeta}>{entry.library.category}</p>
          </>
        )}
      </div>
    </div>
  );
}
