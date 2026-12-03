import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
} from "react";
import styles from "./HomePage.module.css";

/** One piece of a row's marquee: an image with a caption, or a caption alone. */
export type FlowPart = {
  label: string;
  image?: string | null;
  /** Shown when `image` fails to load. */
  fallback?: string;
};

/** A menu row: its link and the marquee the band shows while it is active. */
export type FlowRow = {
  key: string;
  content: ReactNode;
  flow: readonly FlowPart[];
};

type Band = { top: number; height: number };

/** Parts per marquee half; the track holds two identical halves so it loops seamlessly. */
const HALF_LENGTH = 8;

/**
 * A Flowing Menu after React Bits (reactbits.dev/c/components/flowing-menu):
 * one accent band glides to the hovered or focused row and runs that row's
 * marquee. Coarse pointers and narrow screens keep the plain list. Reduced
 * motion keeps the band and strip but drops the glide and the scrolling.
 */
export function FlowingMenu({
  rows,
  className,
}: {
  rows: readonly FlowRow[];
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [band, setBand] = useState<Band>({ top: 0, height: 0 });
  const listRef = useRef<HTMLUListElement>(null);
  const rowRefs = useRef(new Map<number, HTMLLIElement>());

  const place = useCallback((index: number) => {
    const row = rowRefs.current.get(index);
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

  const parts = active === null ? [] : rows[active].flow;
  const half =
    parts.length === 0
      ? []
      : Array.from({ length: HALF_LENGTH }, (_, i) => parts[i % parts.length]);
  const track = [...half, ...half];

  return (
    <div
      className={styles.flowMenu}
      data-active={active === null ? "false" : "true"}
      onPointerLeave={() => setActive(null)}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
      }}
    >
      <div
        className={styles.flowBand}
        style={
          {
            "--band-top": `${band.top}px`,
            "--band-height": `${band.height}px`,
          } as CSSProperties
        }
        aria-hidden="true"
      >
        {track.length > 0 && (
          <div className={styles.flowViewport}>
            <div
              className={styles.flowTrack}
              data-reverse={
                active !== null && active % 2 === 1 ? "true" : undefined
              }
            >
              {track.map((part, copy) => (
                <span className={styles.flowPart} key={copy}>
                  {part.image && (
                    <img
                      src={part.image}
                      alt=""
                      loading="eager"
                      decoding="async"
                      onError={(event) => {
                        const image = event.currentTarget;
                        if (part.fallback && !image.dataset.fallback) {
                          image.dataset.fallback = "true";
                          image.src = part.fallback;
                        }
                      }}
                    />
                  )}
                  <span className={styles.flowName}>{part.label}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <ul ref={listRef} className={`${styles.flowList} ${className ?? ""}`}>
        {rows.map((row, index) => (
          <li
            key={row.key}
            ref={(node) => {
              if (node) rowRefs.current.set(index, node);
              else rowRefs.current.delete(index);
            }}
            data-active={active === index ? "true" : undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") enter(index);
            }}
            onFocus={() => enter(index)}
          >
            {row.content}
          </li>
        ))}
      </ul>
    </div>
  );
}
