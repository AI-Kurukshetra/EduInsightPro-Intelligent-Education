import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authenticateUser } from "@/lib/classly-db";
import { CLASSLY_SESSION_COOKIE, sessionCookieOptions } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const result = await authenticateUser({
      email: body.email ?? "",
      password: body.password ?? "",
    });

    const cookieStore = await cookies();
    cookieStore.set(CLASSLY_SESSION_COOKIE, result.token, sessionCookieOptions());
    return NextResponse.json({ ok: true, redirectTo: `/workspace/${result.viewer.role}` });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to sign in." },
      { status: 400 },
    );
  }
}
