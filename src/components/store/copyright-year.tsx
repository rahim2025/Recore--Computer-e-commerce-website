import { cacheLife } from "next/cache";

/** The current year, cached so the footer can be prerendered without an unstable `new Date()`. */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
