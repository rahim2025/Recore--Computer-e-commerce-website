/**
 * Returns `value` only if it is a same-site path ("/account"), otherwise null.
 * Used for post-login redirects so a crafted link cannot send people to another site.
 */
export function safeNextPath(value: string | string[] | undefined): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}
