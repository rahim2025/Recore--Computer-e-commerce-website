type Params = Record<string, string | string[] | undefined>;

/** Builds `path?query` from search params, applying overrides; empty values are dropped. */
export function storeHref(path: string, params: Params, overrides: Params = {}): string {
  const merged = { ...params, ...overrides };
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    for (const entry of Array.isArray(value) ? value : [value]) {
      if (entry) search.append(key, entry);
    }
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}
