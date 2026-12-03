import { createHmac, timingSafeEqual } from "node:crypto";
import type { DailyUsage, LibraryRank, UsageStore } from "./usage.ts";

/**
 * The private usage dashboard at `GET /dashboard`: the same counts as
 * `GET /usage`, rendered as a page. Signing in with `COL_USAGE_TOKEN` sets an
 * HttpOnly cookie holding its issue time and an HMAC of that time keyed by
 * the token (never the token itself). Sessions expire after 30 days on the
 * server too, and rotating the token signs every browser out.
 */
export type DashboardOptions = {
  store: UsageStore | null;
  token: string | undefined;
  /** Display names keyed by library slug; unknown slugs show the slug. */
  libraryNames: ReadonlyMap<string, string>;
  now?: Date;
};

export const dashboardPath = "/dashboard";
export const dashboardWindows = [7, 30, 90] as const;
type DashboardWindow = (typeof dashboardWindows)[number];

const cookieName = "col_usage_session";
const libraryUrl = (slug: string) => `https://usecol.com/libraries/${encodeURIComponent(slug)}`;

const sessionDays = 30;
const signature = (token: string, issuedAt: number) =>
  createHmac("sha256", token).update(`col-usage-dashboard:${issuedAt}`).digest("hex");

/** A session cookie value: `<issued at, ms>.<signature>`. */
const createSession = (token: string, now: Date) => `${now.getTime()}.${signature(token, now.getTime())}`;

function sameSecret(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** True when the request carries an unexpired session signed with `token`. */
function hasSession(request: Request, token: string, now: Date): boolean {
  const [issued, signed] = cookie(request, cookieName)?.split(".") ?? [];
  const issuedAt = Number(issued);
  if (!signed || !Number.isSafeInteger(issuedAt)) return false;
  const age = now.getTime() - issuedAt;
  return age >= 0 && age < sessionDays * 86_400_000 && sameSecret(signed, signature(token, issuedAt));
}

function cookie(request: Request, name: string): string | null {
  for (const part of request.headers.get("cookie")?.split(";") ?? []) {
    const separator = part.indexOf("=");
    if (separator > 0 && part.slice(0, separator).trim() === name) return part.slice(separator + 1).trim();
  }
  return null;
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

const count = (value: number | undefined) => (value ?? 0).toLocaleString("en-US");

/** Private pages: never cached, indexed, framed or allowed to load anything external. */
const pageHeaders = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

const styles = `
  :root {
    color-scheme: light dark;
    --bg: #f7f7f5; --text: #111; --muted: #5c5c5c; --line: #e2e2de; --faint: #efefeb;
    --accent: #0800ff; --web: #0800ff; --mcp: #e08a00; --focus: #0800ff40;
  }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #000; --text: #fff; --muted: #a3a3a3; --line: #262626; --faint: #141414; --accent: #69a9ff; --web: #69a9ff; --mcp: #fbbf24; --focus: #69a9ff55; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
  main { max-width: 1040px; margin: 0 auto; padding: 40px 24px 56px; }
  a { color: inherit; text-decoration: none; }
  a:hover { color: var(--accent); }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand svg { width: 26px; height: 26px; flex: none; }
  h1 { font-size: 20px; font-weight: 600; letter-spacing: -0.01em; margin: 0; }
  h2 { font-size: 13px; font-weight: 500; color: var(--muted); margin: 0 0 14px; }
  section { margin-top: 44px; }
  header { display: flex; flex-wrap: wrap; gap: 16px 24px; align-items: center; justify-content: space-between; padding-bottom: 20px; border-bottom: 1px solid var(--line); }
  nav { display: flex; gap: 22px; font-size: 14px; color: var(--muted); }
  nav a, nav strong { padding: 4px 0; border-bottom: 2px solid transparent; }
  nav strong { color: var(--text); font-weight: 500; border-bottom-color: var(--accent); }
  .totals { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 24px; margin: 36px 0 0; }
  .totals dt { color: var(--muted); font-size: 13px; }
  .totals dd { margin: 4px 0 0; font-size: 34px; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .totals div:first-child dd { color: var(--accent); }
  .chart { position: relative; display: flex; align-items: flex-end; gap: 3px; height: 220px; padding-top: 8px;
    background: repeating-linear-gradient(to top, var(--line) 0 1px, transparent 1px 25%); }
  .day { flex: 1; display: flex; flex-direction: column-reverse; min-width: 0; height: 100%; }
  .day span { display: block; }
  .day span:last-child { border-radius: 3px 3px 0 0; }
  .day:hover span { filter: brightness(1.2); }
  .web { background: var(--web); }
  .mcp { background: var(--mcp); }
  .axis { display: flex; justify-content: space-between; color: var(--muted); font-size: 12px; margin-top: 8px; font-variant-numeric: tabular-nums; }
  .legend { display: flex; gap: 18px; color: var(--muted); font-size: 13px; }
  .legend i { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 7px; vertical-align: 1px; }
  .section-head { display: flex; justify-content: space-between; align-items: baseline; }
  .table { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; font-size: 14px; }
  th, td { padding: 11px 12px; border-bottom: 1px solid var(--line); text-align: right; white-space: nowrap; }
  th { color: var(--muted); font-weight: 500; font-size: 12px; }
  tbody tr:hover { background: var(--faint); }
  td.rank { color: var(--muted); width: 1%; padding-left: 0; text-align: left; }
  th.lib, td.lib { text-align: left; width: 32%; }
  td.lib a { font-weight: 500; }
  .share { display: block; height: 3px; margin-top: 6px; background: var(--accent); border-radius: 2px; opacity: .8; }
  td.total { font-weight: 600; }
  code { font: 12px ui-monospace, SFMono-Regular, Menlo, monospace; }
  p.muted { color: var(--muted); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  footer { display: flex; justify-content: space-between; gap: 12px; margin-top: 40px; padding-top: 18px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; }
  .signin { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
  .signin form { width: 100%; max-width: 340px; display: flex; flex-direction: column; gap: 10px; }
  .signin .brand { margin-bottom: 18px; }
  label { font-size: 13px; color: var(--muted); }
  input { font: inherit; padding: 11px 12px; color: var(--text); background: transparent; border: 1px solid var(--line); border-radius: 6px; outline: none; }
  input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--focus); }
  button { font: inherit; font-weight: 500; padding: 11px 14px; color: #fff; background: var(--accent); border: 0; border-radius: 6px; cursor: pointer; }
  @media (prefers-color-scheme: dark) { button { color: #000; } }
  button:hover { filter: brightness(1.1); }
  .error { color: #e5484d; font-size: 13px; margin: 0; }
  form.inline { display: inline; margin: 0; }
  form.inline button { padding: 0; color: inherit; background: none; font-size: inherit; font-weight: 400; text-decoration: underline; }
`;

/** Col's mark, inline so the page loads nothing external. */
const mark = `<svg viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="6" fill="var(--accent)"/><path d="M17.5 9.2a5.5 5.5 0 1 0 0 7.6" fill="none" stroke="var(--bg)" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const brand = `<div class="brand">${mark}<h1>Col usage</h1></div>`;

const page = (title: string, body: string, bare = false) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)}</title><style>${styles}</style></head><body>${bare ? body : `<main>${body}</main>`}</body></html>`;

export function renderSignIn(days: DashboardWindow, error?: string): string {
  return page("Col usage", `<main class="signin">
    <form method="post" action="${dashboardPath}">
      ${brand}
      <input type="hidden" name="days" value="${days}">
      <label for="token">Usage token</label>
      <input id="token" name="token" type="password" autocomplete="current-password" required autofocus>
      ${error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : ""}
      <button type="submit">Sign in</button>
    </form></main>`, true);
}

function renderChart(daily: DailyUsage[]): string {
  const peak = Math.max(0, ...daily.map((total) => total.web + total.mcp));
  const bar = (value: number, kind: "web" | "mcp") => value ? `<span class="${kind}" style="height:${(value / peak) * 100}%"></span>` : "";
  const days = daily.map((total) => {
    const label = `${total.day}: ${count(total.web)} site, ${count(total.mcp)} MCP`;
    return `<div class="day" role="listitem" aria-label="${label}" title="${label}">${bar(total.web, "web")}${bar(total.mcp, "mcp")}</div>`;
  }).join("");
  return `<div class="chart" role="list" aria-label="Uses per day">${days}</div>
    <div class="axis"><span>${daily[0]?.day ?? ""}</span><span>Peak ${count(peak)} a day</span><span>${daily.at(-1)?.day ?? ""}</span></div>`;
}

function renderTable(ranking: LibraryRank[], names: ReadonlyMap<string, string>): string {
  if (ranking.length === 0) return `<p class="muted">No uses recorded in this window.</p>`;
  const top = ranking[0]?.total || 1;
  const rows = ranking.map((rank, index) => `<tr>
    <td class="rank">${index + 1}</td>
    <td class="lib"><a href="${libraryUrl(rank.library)}">${escapeHtml(names.get(rank.library) ?? rank.library)}</a><span class="share" style="width:${(rank.total / top) * 100}%"></span></td>
    <td class="total">${count(rank.total)}</td><td>${count(rank.events.view)}</td><td>${count(rank.events.outbound)}</td>
    <td>${count(rank.events.get_library)}</td><td>${count(rank.events.get_component)}</td><td>${count(rank.events.render_component)}</td>
  </tr>`).join("");
  return `<div class="table"><table>
    <thead><tr><th scope="col" class="rank"><span class="sr">#</span></th><th scope="col" class="lib">Library</th><th scope="col">Total</th><th scope="col">Page views</th><th scope="col">Link clicks</th><th scope="col"><code>get_library</code></th><th scope="col"><code>get_component</code></th><th scope="col"><code>render_component</code></th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

export function renderDashboard(store: UsageStore, days: DashboardWindow, names: ReadonlyMap<string, string>, now = new Date()): string {
  const ranking = store.ranking(days, now);
  const sum = (pick: (rank: LibraryRank) => number | undefined) => ranking.reduce((total, rank) => total + (pick(rank) ?? 0), 0);
  const nav = dashboardWindows.map((window) =>
    window === days ? `<strong aria-current="page">${window} days</strong>` : `<a href="${dashboardPath}?days=${window}">${window} days</a>`).join("");
  return page("Col usage", `<header>${brand}<nav aria-label="Window">${nav}</nav></header>
    <dl class="totals">
      <div><dt>Total uses</dt><dd>${count(sum((rank) => rank.total))}</dd></div>
      <div><dt>Page views</dt><dd>${count(sum((rank) => rank.events.view))}</dd></div>
      <div><dt>Link clicks</dt><dd>${count(sum((rank) => rank.events.outbound))}</dd></div>
      <div><dt>MCP calls</dt><dd>${count(sum((rank) => rank.mcp))}</dd></div>
      <div><dt>Libraries used</dt><dd>${count(ranking.length)}</dd></div>
    </dl>
    <section><div class="section-head"><h2>Per day</h2><div class="legend"><span><i class="web"></i>Site</span><span><i class="mcp"></i>MCP</span></div></div>${renderChart(store.daily(days, now))}</section>
    <section><h2>Libraries</h2>${renderTable(ranking, names)}</section>
    <footer><span>Updated ${now.toISOString().slice(0, 16).replace("T", " ")} UTC · days in UTC</span><form class="inline" method="post" action="${dashboardPath}/sign-out"><button type="submit">Sign out</button></form></footer>`);
}

const maxSignInBytes = 4096;

/** Reads at most `limit` bytes of the body, or null when it is longer. */
async function readSmallBody(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      reader.releaseLock();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const html = (body: string, status = 200, headers: Record<string, string> = {}) =>
  new Response(body, { status, headers: { ...pageHeaders, ...headers } });

const sessionCookie = (value: string, maxAge: number) =>
  `${cookieName}=${value}; Path=${dashboardPath}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

/**
 * Serves `/dashboard` (page or sign-in form), `POST /dashboard` (sign in with
 * the token as URL-encoded form field `token`) and `POST /dashboard/sign-out`. Returns 404 when
 * usage tracking is not configured, like `/usage`.
 */
export async function serveDashboard(request: Request, { store, token, libraryNames, now = new Date() }: DashboardOptions): Promise<Response> {
  if (!store || !token) return new Response("Usage tracking is not configured", { status: 404 });
  const url = new URL(request.url);
  const redirect = (location: string, setCookie?: string) =>
    new Response(null, { status: 303, headers: { location, "cache-control": "no-store", ...(setCookie ? { "set-cookie": setCookie } : {}) } });

  // Only a same-site POST carries the SameSite=Strict cookie, so other sites cannot sign anyone out.
  if (url.pathname === `${dashboardPath}/sign-out`) {
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
    if (!hasSession(request, token, now)) return redirect(dashboardPath);
    return redirect(dashboardPath, sessionCookie("", 0));
  }
  if (url.pathname !== dashboardPath) return new Response("Not found", { status: 404 });

  const windowFrom = (value: string | null): DashboardWindow =>
    dashboardWindows.find((window) => window === Number(value ?? 7)) ?? 7;
  const dashboardUrl = (days: DashboardWindow) => (days === 7 ? dashboardPath : `${dashboardPath}?days=${days}`);

  if (request.method === "POST") {
    const body = await readSmallBody(request, maxSignInBytes);
    if (body === null) return new Response("Request body too large", { status: 413 });
    const form = new URLSearchParams(body);
    const submitted = form.get("token");
    const days = windowFrom(form.get("days"));
    if (submitted === null || !sameSecret(submitted, token)) return html(renderSignIn(days, "That token is not right."), 401);
    return redirect(dashboardUrl(days), sessionCookie(createSession(token, now), sessionDays * 86_400));
  }
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD, POST" } });

  const days = windowFrom(url.searchParams.get("days"));
  if (!hasSession(request, token, now)) return html(renderSignIn(days));
  return html(renderDashboard(store, days, libraryNames, now));
}
