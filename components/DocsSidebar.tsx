import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { usePathname } from "@/hooks/use-pathname";
import { Link } from "@/components/Link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

const sections = [
  {
    title: "Get started",
    pages: [
      ["/docs", "Overview"],
      ["/docs/find-a-library", "Find a library"],
      ["/docs/agents", "Agents and LLMs"],
    ],
  },
  {
    title: "MCP",
    pages: [
      ["/mcp", "Set up Col MCP"],
      ["/mcp/agents", "Agent guide"],
    ],
  },
  {
    title: "Contribute",
    pages: [
      ["/docs/request-a-library", "Request a library"],
      ["/docs/report-issues", "Report issues"],
      ["/docs/pull-requests", "Open a pull request"],
    ],
  },
] as const satisfies readonly { title: string; pages: readonly (readonly [href: string, label: string])[] }[];

type DocsPage = (typeof sections)[number]["pages"][number];

const pages: readonly DocsPage[] = sections.flatMap<DocsPage>(({ pages: sectionPages }) => sectionPages);

/**
 * Keeps an absolutely positioned pill on the item matching `selector` inside
 * `container`, so the pill slides from item to item as the selection changes.
 */
function useSlidingPill(container: RefObject<HTMLElement | null>, selector: string, deps: unknown[]) {
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 });
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const box = container.current;
    const target = box?.querySelector<HTMLElement>(selector);
    // Measure against the container itself: nested lists are positioned, so offsetTop would be list-relative.
    const top = target && box ? target.getBoundingClientRect().top - box.getBoundingClientRect().top : 0;
    setStyle(target ? { transform: `translateY(${top}px)`, height: target.offsetHeight, opacity: 1 } : { opacity: 0 });
    // Place the pill without animating on first paint; slide on every change after that.
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { style, ready };
}

/** Section navigation for the docs, with the same sliding pill as the main sidebar. */
export function DocsSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groupsRef = useRef<HTMLDivElement>(null);
  const current = pages.find(([href]) => href === pathname);
  const pill = useSlidingPill(groupsRef, '[aria-current="page"]', [pathname, open]);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <nav aria-label="Documentation pages" className="docs-nav">
      <button type="button" className="docs-nav-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="cap">{current?.[1] ?? "Documentation"}</span>
        <ChevronDown aria-hidden />
      </button>
      <div ref={groupsRef} className="docs-nav-groups" data-open={open}>
        <span className="docs-nav-pill" data-ready={pill.ready} style={pill.style} aria-hidden />
        {sections.map(({ title, pages: sectionPages }) => (
          <div key={title} className="docs-nav-group">
            <p className="docs-nav-heading">{title}</p>
            <ul>
              {sectionPages.map(([href, label]) => (
                <li key={href}>
                  <Link to={href} aria-current={pathname === href ? "page" : undefined} className="docs-nav-link">
                    <span className="cap">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

/**
 * Wraps the docs page body and replays an entrance on every page change: the
 * new page slides in from the side you are moving towards.
 */
export function DocsTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const index = pages.findIndex(([href]) => href === pathname);
  const previousIndex = useRef<number | null>(null);
  const direction = previousIndex.current === null ? "initial" : index >= previousIndex.current ? "forward" : "back";

  useEffect(() => {
    previousIndex.current = index;
  }, [index]);

  return (
    <div key={pathname} className="docs-page" data-direction={direction}>
      {children}
    </div>
  );
}

/** Previous and next page links at the end of each docs page. */
export function DocsPageNavigation() {
  const pathname = usePathname();
  const index = pages.findIndex(([href]) => href === pathname);
  if (index < 0) return null;

  const previous = pages[index - 1];
  const next = pages[index + 1];

  return (
    <nav aria-label="Documentation pagination" className="docs-pager">
      {previous ? (
        <Link to={previous[0]} aria-label={`Previous: ${previous[1]}`} className="docs-pager-link">
          <ArrowLeft className="docs-pager-arrow" aria-hidden />
          <span className="docs-pager-copy">
            <span className="docs-pager-label">Previous</span>
            <span className="docs-pager-title">{previous[1]}</span>
          </span>
        </Link>
      ) : <span />}
      {next ? (
        <Link to={next[0]} aria-label={`Next: ${next[1]}`} className="docs-pager-link docs-pager-next">
          <span className="docs-pager-copy">
            <span className="docs-pager-label">Next</span>
            <span className="docs-pager-title">{next[1]}</span>
          </span>
          <ArrowRight className="docs-pager-arrow" aria-hidden />
        </Link>
      ) : <span />}
    </nav>
  );
}

/** "On this page": the page's section headings, with a pill that follows the one being read. */
export function DocsToc() {
  const listRef = useRef<HTMLUListElement>(null);
  const [items, setItems] = useState<{ id: string; title: string }[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const pill = useSlidingPill(listRef, '[aria-current="location"]', [active, items]);

  // The router can keep the previous article mounted while the next page loads, so keying the
  // scan on the pathname races the content swap. Watch the DOM instead: rescan whenever the
  // article's headings actually change (batched per frame), and measure the complete current
  // heading set on scroll frames instead of relying on partial IntersectionObserver entries.
  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".docs-layout-main");
    const root = document.querySelector<HTMLElement>(".app-frame-panel");
    if (!main || !root) return;
    let headings: HTMLElement[] = [];
    let signature = "";
    let scanFrame = 0;
    let spyFrame = 0;

    const updateActive = () => {
      spyFrame = 0;
      if (headings.length === 0) {
        setActive(null);
        return;
      }
      const rootRect = root.getBoundingClientRect();
      const bandBottom = rootRect.top + rootRect.height * 0.35;
      const positions = headings.map((heading) => ({ heading, rect: heading.getBoundingClientRect() }));
      const inBand = positions
        .filter(({ rect }) => rect.top < bandBottom && rect.bottom > rootRect.top)
        .sort((a, b) => a.rect.top - b.rect.top);
      let next = inBand[0]?.heading.id ?? null;

      // Short pages can run out of scroll distance before their trailing headings reach the
      // top band. At the end, promote the first heading still waiting below the band.
      const maxScroll = root.scrollHeight - root.clientHeight;
      const atBottom = maxScroll > 0 && root.scrollTop >= maxScroll - 1;
      if (atBottom) {
        const belowBand = positions
          .filter(({ rect }) => rect.top >= bandBottom && rect.top < rootRect.bottom)
          .sort((a, b) => a.rect.top - b.rect.top)[0];
        if (belowBand) next = belowBand.heading.id;
      }
      if (next) setActive(next);
    };

    const scheduleSpy = () => {
      cancelAnimationFrame(spyFrame);
      spyFrame = requestAnimationFrame(updateActive);
    };
    const scan = () => {
      const nextHeadings = [...main.querySelectorAll<HTMLElement>("h2[id]")];
      const next = nextHeadings.map((heading) => heading.id).join("\0");
      if (next === signature) return;
      signature = next;
      headings = nextHeadings;
      setItems(headings.map((heading) => ({ id: heading.id, title: heading.dataset.title ?? heading.textContent ?? "" })));
      setActive(headings[0]?.id ?? null);
      scheduleSpy();
    };
    const scheduleScan = () => {
      cancelAnimationFrame(scanFrame);
      scanFrame = requestAnimationFrame(scan);
    };
    scheduleScan();
    const mutations = new MutationObserver(scheduleScan);
    mutations.observe(main, { childList: true, subtree: true });
    const resize = new ResizeObserver(scheduleSpy);
    resize.observe(main);
    resize.observe(root);
    root.addEventListener("scroll", scheduleSpy, { passive: true });
    window.addEventListener("resize", scheduleSpy);
    return () => {
      mutations.disconnect();
      resize.disconnect();
      root.removeEventListener("scroll", scheduleSpy);
      window.removeEventListener("resize", scheduleSpy);
      cancelAnimationFrame(scanFrame);
      cancelAnimationFrame(spyFrame);
    };
  }, []);

  if (items.length < 2) return null;

  return (
    <nav aria-label="On this page" className="docs-toc">
      <p className="docs-nav-heading">On this page</p>
      <ul ref={listRef}>
        <li className="docs-toc-pill" data-ready={pill.ready} style={pill.style} aria-hidden role="presentation" />
        {items.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              className="docs-toc-link"
              onClick={(event) => {
                const target = document.getElementById(id);
                if (!target) return;
                event.preventDefault();
                target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
                history.replaceState(null, "", `#${id}`);
                setActive(id);
              }}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
