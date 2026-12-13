import "server-only";
import { revalidatePath } from "next/cache";

/**
 * Call after every admin mutation. Refreshes all admin pages, including the client-side
 * router cache, so edit pages never show data from before the change.
 */
export function refreshAdmin() {
  revalidatePath("/admin", "layout");
}
