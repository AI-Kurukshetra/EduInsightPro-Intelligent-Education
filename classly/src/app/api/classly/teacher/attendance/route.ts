import { NextResponse } from "next/server";
import { saveAttendance } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      classId?: number;
      studentId?: number;
      attendanceDate?: string;
      status?: "Present" | "Absent" | "Late";
    };
    await saveAttendance(viewer, {
      classId: Number(body.classId),
      studentId: Number(body.studentId),
      attendanceDate: body.attendanceDate ?? "",
      status:
        body.status === "Absent" || body.status === "Late" ? body.status : "Present",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save attendance." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}
