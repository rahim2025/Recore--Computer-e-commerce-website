import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getAccount } from "@/server/services/customers";
import { getUserById } from "@/server/services/users";
import { readSession } from "./session";

/** The signed-in admin, re-checked against the database (role changes apply immediately). */
export const getCurrentAdmin = cache(async () => {
  const session = await readSession();
  if (!session) return null;
  const user = await getUserById(session.userId);
  return user?.role === "ADMIN" ? user : null;
});

/**
 * Call at the top of every admin page, server action and route handler.
 * The proxy only does an optimistic check; this is the real authorization.
 */
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** The signed-in user of any role (customer or admin), re-checked against the database. */
export const getCurrentUser = cache(async () => {
  const session = await readSession();
  if (!session) return null;
  return getAccount(session.userId);
});

/** For account pages and actions: sends visitors to the customer sign-in, then back to `next`. */
export async function requireUser(next = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(`/account/login?next=${encodeURIComponent(next)}`);
  return user;
}
