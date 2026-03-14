import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { CLASSLY_SESSION_COOKIE, sessionCookieOptions } from "@/lib/classly-auth";
import { deleteSession } from "@/lib/classly-db";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLASSLY_SESSION_COOKIE)?.value;
  if (token) {
  await deleteSession(token);
  }

  cookieStore.set(CLASSLY_SESSION_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });

  return NextResponse.redirect(new URL("/", request.url));
}
