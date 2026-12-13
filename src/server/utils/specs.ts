export type Specs = Record<string, string>;

/**
 * Parses "key: value" lines (one spec per line) into an object.
 * Lines without a colon, or with an empty key or value, are reported in `invalidLines`.
 */
export function parseSpecs(text: string): { specs: Specs; invalidLines: string[] } {
  const specs: Specs = {};
  const invalidLines: string[] = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const index = line.indexOf(":");
    const key = index > 0 ? line.slice(0, index).trim() : "";
    const value = index > 0 ? line.slice(index + 1).trim() : "";
    if (!key || !value) {
      invalidLines.push(line);
      continue;
    }
    specs[key] = value;
  }

  return { specs, invalidLines };
}

export function formatSpecs(specs: Specs): string {
  return Object.entries(specs)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}

/** Narrows a stored JSON value to a flat string record, dropping anything else. */
export function coerceSpecs(value: unknown): Specs {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const result: Specs = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string" || typeof entry === "number") result[key] = String(entry);
  }
  return result;
}
