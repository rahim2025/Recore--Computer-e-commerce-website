import { jwtVerify, SignJWT } from "jose";
import { env } from "../config";
import { SESSION_TTL_SECONDS } from "./constants";

export type SessionRole = "CUSTOMER" | "ADMIN";

export type SessionPayload = {
  userId: string;
  role: SessionRole;
};

const ALGORITHM = "HS256";

const key = () => new TextEncoder().encode(env.sessionSecret());

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key());
}

/** Returns the payload for a valid, unexpired token, otherwise null. */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const secret = key(); // misconfiguration should throw, not look like "logged out"
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: [ALGORITHM] });
    const role = payload.role;
    if (!payload.sub || (role !== "ADMIN" && role !== "CUSTOMER")) return null;
    return { userId: payload.sub, role };
  } catch {
    return null;
  }
}
