import type { Integration, IntegrationType } from "@/data/integrations";
import type { SearchResult } from "@/lib/directory";

/** Library/component search over the full catalog, ready for one query at a time. */
export type DirectorySearcher = (query: string) => SearchResult[];

/** Search functions used by the site-wide quick search. */
export interface SiteSearchers {
  searchDirectory: DirectorySearcher;
  searchIntegrations: (query: string) => Integration[];
  integrationTypes: (integration: Integration) => IntegrationType[];
}

let directorySearcherPromise: Promise<DirectorySearcher> | null = null;

/**
 * Loads the registry, component index, and directory searcher on demand. The
 * catalog is large, so callers start this from a user interaction rather than
 * during the homepage's first paint.
 */
export function loadDirectorySearcher(): Promise<DirectorySearcher> {
  directorySearcherPromise ??= Promise.all([
    import("@/lib/directory"),
    import("@/data/libraries"),
    import("@/data/components"),
  ]).then(([{ createDirectorySearch }, { libraries }, { componentIndex }]) => {
    const search = createDirectorySearch(libraries, componentIndex);
    return (query: string) => search({ query, category: null, stacks: [], useCases: [], sort: "curated" });
  }).catch((error: unknown) => {
    // Forget the failed load so the next attempt fetches the chunks again.
    directorySearcherPromise = null;
    throw error;
  });
  return directorySearcherPromise;
}

let siteSearchersPromise: Promise<SiteSearchers> | null = null;

/** Loads every searcher the site-wide quick search needs, sharing the directory loader above. */
export function loadSiteSearchers(): Promise<SiteSearchers> {
  siteSearchersPromise ??= Promise.all([
    loadDirectorySearcher(),
    import("@/lib/integration-directory"),
    import("@/data/integrations"),
  ]).then(([searchDirectory, { createIntegrationSearch }, { integrations, integrationTypes }]) => {
    const searchIntegrations = createIntegrationSearch(integrations);
    return {
      searchDirectory,
      searchIntegrations: (query: string) => searchIntegrations({ query, type: null, client: null, publisher: null }),
      integrationTypes,
    };
  }).catch((error: unknown) => {
    // Forget the failed load so a retry fetches the chunks again.
    siteSearchersPromise = null;
    throw error;
  });
  return siteSearchersPromise;
}
