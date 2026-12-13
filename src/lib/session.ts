import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/server/auth/constants";
import { signSessionToken, verifySessionToken, type SessionPayload } from "@/server/auth/token";

export async function createSession(payload: SessionPayload) {
  const token = await signSessionToken(payload);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function readSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  // Verifying a token reads the current time; mark the render as request-time first.
  await connection();
  return verifySessionToken(token);
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}
