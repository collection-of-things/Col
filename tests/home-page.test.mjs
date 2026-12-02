import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { page } from "./site.mjs";

test("homepage keeps its story sections, search shortcuts, and new-tab library links", async () => {
  const html = await page("/");
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const sections = ["home-title", "what-we-have", "what-we-do", "roadmap-title", "<footer"];
  let previous = -1;
  for (const section of sections) {
    const position = markup.indexOf(section);
    assert.ok(position > previous, `Missing or misplaced section: ${section}`);
    previous = position;
  }
  const headline = markup.match(/<h1\b[^>]*id="home-title"[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
  assert.equal(headline.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), "A library of libraries.");
  for (const query of ["React", "Animation", "Tailwind", "Icons", "3D"]) {
    assert.ok(markup.includes(`href="/libraries?q=${query}"`), `Missing search shortcut: ${query}`);
  }
  const details = markup.match(/<section\b[^>]*aria-labelledby="what-we-have-title"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
  for (const route of ["/components", "/integrations", "/mcp"]) {
    assert.ok(details.includes(`href="${route}"`), `Missing catalogue entry point: ${route}`);
  }
  const libraryLinks = [...markup.matchAll(/<a\b[^>]*href="\/libraries\/[^>]+>/g)];
  assert.ok(libraryLinks.length >= 3);
  for (const link of libraryLinks) {
    assert.ok(link[0].includes('target="_blank"'));
    assert.ok(link[0].includes('rel="noopener noreferrer"'));
  }
  assert.ok(markup.includes('href="https://github.com/collection-of-things/Col/issues/new"'));
});

test("homepage components only use classes the CSS module defines", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const defined = new Set([...read("../components/HomePage.module.css").matchAll(/\.([a-zA-Z][\w-]*)/g)].map(([, name]) => name));
  for (const file of ["HomeHero", "HomeStory", "RollText", "RoadmapSection", "SiteFooter", "WhatsInsideSection", "WhatWeDoSection"]) {
    for (const [, name] of read(`../components/${file}.tsx`).matchAll(/styles\.(\w+)/g)) {
      assert.ok(defined.has(name), `${file}.tsx uses styles.${name}, which HomePage.module.css does not define`);
    }
  }
});
