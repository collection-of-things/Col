import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";
import { Link } from "@/components/Link";
import { ArrowUpRight } from "lucide-react";
import type { Library } from "@/data/libraries";
import styles from "./HomePage.module.css";

/** A library with the preview images the flowing band shows. */
export type ShelfEntry = {
  library: Library;
  /** The library's own website preview; the mark is the fallback. */
  preview: string | null;
  mark: string;
};

type Band = { top: number; height: number };

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The stacks as a Flowing Menu (reactbits.dev/c/components/flowing-menu): one
 * accent band glides between rows, and the row it covers runs a marquee of that
 * library's website previews. Fine pointers and motion-enabled visitors only;
 * everyone else keeps the plain list.
 */
export function LibraryFlowingMenu({ entries }: { entries: readonly ShelfEntry[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [band, setBand] = useState<Band>({ top: 0, height: 0 });
  const listRef = useRef<HTMLUListElement>(null);
  const rows = useRef(new Map<number, HTMLLIElement>());

  const place = useCallback((index: number) => {
    const row = rows.current.get(index);
    const list = listRef.current;
    if (!row || !list) return;
    const rowBox = row.getBoundingClientRect();
    const listBox = list.getBoundingClientRect();
    setBand({ top: rowBox.top - listBox.top, height: rowBox.height });
  }, []);

  const enter = (index: number) => {
    place(index);
    setActive(index);
  };

  // Rows move when the window resizes; re-measure the band against its row.
  useEffect(() => {
    if (active === null) return;
    const sync = () => place(active);
    const observer = new ResizeObserver(sync);
    if (listRef.current) observer.observe(listRef.current);
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, [active, place]);

  const entry = active === null ? null : entries[active];
  // The strip leads with the hovered library and cycles through the rest, long
  // enough that half of it always covers the band.
  const flow = active === null
    ? []
    : Array.from({ length: 16 }, (_, offset) => entries[(active + offset) % entries.length]);

  return (
    <div
      className={styles.flowMenu}
      data-active={active === null ? "false" : "true"}
      onPointerLeave={() => setActive(null)}
    >
      <div
        className={styles.flowBand}
        style={{ "--band-top": `${band.top}px`, "--band-height": `${band.height}px` } as CSSProperties}
        aria-hidden="true"
      >
        {entry && (
          <div className={styles.flowTrack} data-reverse={active !== null && active % 2 === 1 ? "true" : undefined}>
            {flow.map((candidate, copy) => (
              <span className={styles.flowPart} key={copy}>
                <img
                  src={candidate.preview ?? candidate.mark}
                  alt=""
                  loading="eager"
                  decoding="async"
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (!image.dataset.fallback) {
                      image.dataset.fallback = "true";
                      image.src = candidate.mark;
                    }
                  }}
                />
                <span className={styles.flowName}>{candidate.library.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <ul ref={listRef} className={styles.shelves}>
        {entries.map(({ library }, index) => (
          <li
            key={library.slug}
            ref={(node) => {
              if (node) rows.current.set(index, node);
              else rows.current.delete(index);
            }}
            data-active={active === index ? "true" : undefined}
          >
            <Link
              to="/libraries/$slug"
              params={{ slug: library.slug }}
              {...newTab}
              className={styles.shelfLink}
              onPointerEnter={(event: PointerEvent) => {
                if (event.pointerType === "mouse") enter(index);
              }}
              onFocus={(_event: FocusEvent) => enter(index)}
            >
              <span className={styles.shelfIndex}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.shelfName}>{library.name}</span>
              <span className={styles.shelfMeta}>{library.category}</span>
              <ArrowUpRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
