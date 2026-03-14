import { cookies } from "next/headers";
import type { RoleId } from "@/lib/classly-data";
import type { SessionUser } from "@/lib/classly-types";
import { getSessionUser } from "@/lib/classly-db";

export const CLASSLY_SESSION_COOKIE = "classly_session";

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLASSLY_SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return await getSessionUser(token);
}

export async function requireCurrentUser(allowedRoles?: RoleId[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Sign in required.", 401);
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new AuthError("You do not have access to this area.", 403);
  }
  return user;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}
