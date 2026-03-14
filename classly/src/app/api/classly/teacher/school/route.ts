import { NextResponse } from "next/server";
import { upsertSchool } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      name?: string;
      districtName?: string;
      address?: string;
    };
    await upsertSchool(viewer, {
      name: body.name ?? "",
      districtName: body.districtName ?? "",
      address: body.address ?? "",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save school." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}
