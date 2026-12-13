import { prisma } from "../db";
import { hashPassword, verifyPassword } from "../auth/password";
import type { LoginInput } from "../validation/auth";

const publicUser = { id: true, name: true, email: true, role: true } as const;

// Compared against when the email is unknown so response time doesn't reveal which emails exist.
const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7Z3RgYbm8e8Zq3k3yT3q0q1Y3W5Q2eK";

/** Returns the user when the credentials are valid, otherwise null. */
export async function authenticate({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id }, select: publicUser });
}

/** Creates the admin, or resets its password/role if the email already exists. */
export async function ensureAdmin(input: { name: string; email: string; password: string }) {
  const passwordHash = await hashPassword(input.password);
  return prisma.user.upsert({
    where: { email: input.email },
    update: { passwordHash, role: "ADMIN", name: input.name },
    create: { name: input.name, email: input.email, passwordHash, role: "ADMIN" },
    select: publicUser,
  });
}
