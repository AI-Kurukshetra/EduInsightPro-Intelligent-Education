import { formatDateTime, query, queryOne } from "@/lib/classly-core-db";
import type {
  AnalyticsSummary,
  AssessmentInput,
  AssessmentQuestionRecord,
  AssessmentRecord,
  AssessmentSubmissionRecord,
  AttendanceInput,
  AttendanceRecord,
  ClassInput,
  ClassroomRecord,
  ExportInput,
  ExportRecord,
  InterventionInput,
  InterventionRecord,
  MessageInput,
  MessageRecord,
  SchoolInput,
  SchoolRecord,
  SessionUser,
  StudentAssignment,
  StudentAnswerInput,
  StudentCoachTip,
  StudentDirectoryEntry,
  StudentEnrollmentInput,
  StudentGoal,
  StudentRecord,
  StudentWorkspaceData,
  TeacherConnectionInput,
  TeacherProfile,
  TeacherWorkspaceData,
} from "@/lib/classly-types";

export async function getTeacherWorkspaceData(viewer: SessionUser): Promise<TeacherWorkspaceData> {
  const activeTeacher: TeacherProfile = {
    id: viewer.id,
    name: viewer.name,
    email: viewer.email,
  };

  const school = await queryOne<SchoolRecord>(
    `
      SELECT id, name, district_name AS "districtName", address
      FROM schools
      WHERE org_id = ?
      ORDER BY id ASC
      LIMIT 1
    `,
    [viewer.orgId],
  );

  const classrooms = await query<ClassroomRecord>(
    `
      SELECT
        c.id,
        c.name,
        c.subject,
        c.grade_level AS "gradeLevel",
        COUNT(e.id) AS "rosterCount"
      FROM classes c
      LEFT JOIN enrollments e ON e.class_id = c.id
      WHERE c.org_id = ?
      GROUP BY c.id
      ORDER BY c.created_at DESC, c.id DESC
    `,
    [viewer.orgId],
  );

  const students = (await query<StudentRecord & { invited: number | boolean; email: string | null }>(
    `
      SELECT
        s.id,
        s.name,
        s.grade_level AS "gradeLevel",
        COUNT(e.id) AS "classCount",
        u.email AS "email",
        CASE WHEN s.user_id IS NULL THEN 0 ELSE 1 END AS "invited"
      FROM students s
      LEFT JOIN enrollments e ON e.student_id = s.id
      LEFT JOIN app_users u ON u.id = s.user_id
      WHERE s.org_id = ?
      GROUP BY s.id, u.email
      ORDER BY s.created_at DESC, s.id DESC
    `,
    [viewer.orgId],
  )).map((student) => ({ ...student, invited: Boolean(student.invited) }));

  const assessmentsRaw = await query<{
    id: number;
    classId: number;
    title: string;
    classroomLabel: string;
    dueAt: string | null;
    status: "Draft" | "Published";
    questionCount: number;
    estimatedMinutes: number;
    assignedCount: number;
  }>(
    `
      SELECT
        a.id,
        a.class_id AS "classId",
        a.title,
        c.name AS "classroomLabel",
        a.due_at AS "dueAt",
        a.status,
        a.question_count AS "questionCount",
        a.estimated_minutes AS "estimatedMinutes",
        COUNT(ap.id) AS "assignedCount"
      FROM assessments a
      INNER JOIN classes c ON c.id = a.class_id
      LEFT JOIN assessment_progress ap ON ap.assessment_id = a.id
      WHERE a.org_id = ?
      GROUP BY a.id, c.name
      ORDER BY a.created_at DESC, a.id DESC
    `,
    [viewer.orgId],
  );

  const assessments = (await Promise.all(
    assessmentsRaw.map(async (assessment) => ({
      id: assessment.id,
      classId: assessment.classId,
      title: assessment.title,
      classroomLabel: assessment.classroomLabel,
      dueLabel: assessment.dueAt ? `Due ${formatDateTime(assessment.dueAt)}` : "No due date",
      status: assessment.status,
      questionCount: assessment.questionCount,
      estimatedMinutes: assessment.estimatedMinutes,
      assignedCount: assessment.assignedCount,
      questions: await listAssessmentQuestions(assessment.id),
      submissions: await listAssessmentSubmissions(assessment.id),
    })),
  )) as AssessmentRecord[];

  const attendance = await query<AttendanceRecord>(
    `
      SELECT
        ar.id,
        ar.class_id AS "classId",
        c.name AS "className",
        ar.student_id AS "studentId",
        s.name AS "studentName",
        ar.attendance_date AS "attendanceDate",
        ar.status
      FROM attendance_records ar
      INNER JOIN classes c ON c.id = ar.class_id
      INNER JOIN students s ON s.id = ar.student_id
      WHERE ar.org_id = ?
      ORDER BY ar.attendance_date DESC, ar.id DESC
      LIMIT 25
    `,
    [viewer.orgId],
  );

  const messages = await query<MessageRecord>(
    `
      SELECT
        m.id,
        s.name AS "recipientName",
        m.subject,
        m.body,
        m.created_at AS "createdAt"
      FROM messages m
      INNER JOIN students s ON s.id = m.student_id
      WHERE m.org_id = ?
      ORDER BY m.created_at DESC, m.id DESC
      LIMIT 25
    `,
    [viewer.orgId],
  );

  const interventions = await query<InterventionRecord>(
    `
      SELECT
        i.id,
        i.student_id AS "studentId",
        s.name AS "studentName",
        i.class_id AS "classId",
        c.name AS "className",
        i.title,
        i.detail,
        i.status,
        i.created_at AS "createdAt"
      FROM interventions i
      INNER JOIN students s ON s.id = i.student_id
      INNER JOIN classes c ON c.id = i.class_id
      WHERE i.org_id = ?
      ORDER BY i.created_at DESC, i.id DESC
      LIMIT 25
    `,
    [viewer.orgId],
  );

  const exports = await query<ExportRecord>(
    `
      SELECT id, title, section, created_at AS "createdAt"
      FROM export_logs
      WHERE org_id = ?
      ORDER BY created_at DESC, id DESC
      LIMIT 25
    `,
    [viewer.orgId],
  );

  return {
    viewer,
    activeTeacher,
    school: school ?? null,
    classrooms,
    students,
    assessments,
    attendance,
    messages,
    interventions,
    exports,
    analytics: await buildAnalytics(viewer.orgId, classrooms.length, students.length, assessments),
  };
}

export async function getStudentWorkspaceData(
  viewer: SessionUser,
  requestedStudentId?: number,
): Promise<StudentWorkspaceData> {
  let students: StudentDirectoryEntry[] = [];
  let activeStudent: StudentDirectoryEntry | null = null;

  if (viewer.role === "student") {
    const ownStudent = await queryOne<StudentDirectoryEntry>(
      `
        SELECT id, name, grade_level AS "gradeLevel"
        FROM students
        WHERE org_id = ? AND user_id = ?
        LIMIT 1
      `,
      [viewer.orgId, viewer.id],
    );
    students = ownStudent ? [ownStudent] : [];
    activeStudent = ownStudent ?? null;
  } else {
    students = await query<StudentDirectoryEntry>(
      `
        SELECT id, name, grade_level AS "gradeLevel"
        FROM students
        WHERE org_id = ?
        ORDER BY name ASC
      `,
      [viewer.orgId],
    );
    activeStudent =
      students.find((student) => student.id === requestedStudentId) ?? students[0] ?? null;
  }

  if (!activeStudent) {
    return {
      viewer,
      students,
      activeStudent: null,
      assignments: [],
      goals: [],
      coachTips: [],
      attendance: [],
      messages: [],
      reports: {
        totalAssignments: 0,
        completedAssignments: 0,
        averageMastery: 0,
      },
    };
  }

  const assignmentsRaw = await query<{
    progressId: number;
    assessmentId: number;
    title: string;
    subject: string;
    className: string;
    dueAt: string | null;
    estimatedMinutes: number;
    completed: boolean;
    mastery: number;
    submittedAt: string | null;
  }>(
    `
      SELECT
        ap.id AS "progressId",
        a.id AS "assessmentId",
        a.title,
        c.subject,
        c.name AS "className",
        a.due_at AS "dueAt",
        a.estimated_minutes AS "estimatedMinutes",
        ap.completed,
        ap.mastery,
        ap.submitted_at AS "submittedAt"
      FROM assessment_progress ap
      INNER JOIN assessments a ON a.id = ap.assessment_id
      INNER JOIN classes c ON c.id = a.class_id
      WHERE ap.student_id = ? AND a.org_id = ?
      ORDER BY a.due_at IS NULL, a.due_at ASC, a.id DESC
    `,
    [activeStudent.id, viewer.orgId],
  );

  const assignments = (await Promise.all(
    assignmentsRaw.map(async (assignment) => ({
      progressId: assignment.progressId,
      assessmentId: assignment.assessmentId,
      title: assignment.title,
      subject: assignment.subject,
      className: assignment.className,
      dueLabel: assignment.dueAt ? `Due ${formatDateTime(assignment.dueAt)}` : "No due date",
      estimatedMinutes: assignment.estimatedMinutes,
      completed: Boolean(assignment.completed),
      mastery: assignment.mastery,
      submittedAt: assignment.submittedAt,
      questions: await listStudentQuestions(assignment.progressId),
    })),
  )) as StudentAssignment[];

  const goals = buildStudentGoals(assignments);
  const coachTips = buildCoachTips(assignments, goals);

  const attendance = await query<AttendanceRecord>(
    `
      SELECT
        ar.id,
        ar.class_id AS "classId",
        c.name AS "className",
        ar.student_id AS "studentId",
        s.name AS "studentName",
        ar.attendance_date AS "attendanceDate",
        ar.status
      FROM attendance_records ar
      INNER JOIN classes c ON c.id = ar.class_id
      INNER JOIN students s ON s.id = ar.student_id
      WHERE ar.student_id = ? AND ar.org_id = ?
      ORDER BY ar.attendance_date DESC, ar.id DESC
      LIMIT 25
    `,
    [activeStudent.id, viewer.orgId],
  );

  const messages = await query<MessageRecord>(
    `
      SELECT
        m.id,
        s.name AS "recipientName",
        m.subject,
        m.body,
        m.created_at AS "createdAt"
      FROM messages m
      INNER JOIN students s ON s.id = m.student_id
      WHERE m.student_id = ? AND m.org_id = ?
      ORDER BY m.created_at DESC, m.id DESC
      LIMIT 25
    `,
    [activeStudent.id, viewer.orgId],
  );

  return {
    viewer,
    students,
    activeStudent,
    assignments,
    goals,
    coachTips,
    attendance,
    messages,
    reports: {
      totalAssignments: assignments.length,
      completedAssignments: assignments.filter((item) => item.completed).length,
      averageMastery:
        assignments.length > 0
          ? Math.round(assignments.reduce((sum, item) => sum + item.mastery, 0) / assignments.length)
          : 0,
    },
  };
}

export async function connectTeacher(viewer: SessionUser, input: TeacherConnectionInput) {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name || !email) {
    throw new Error("Teacher name and email are required.");
  }

  const collision = await queryOne<{ id: number }>(
    "SELECT id FROM app_users WHERE lower(email) = lower(?) AND id != ? LIMIT 1",
    [email, viewer.id],
  );
  if (collision) {
    throw new Error("That email is already in use by another account.");
  }

  await query("UPDATE app_users SET name = ?, email = ? WHERE id = ?", [
    name,
    email,
    viewer.id,
  ]);
  await ensureLegacyTeacherId(name, email);
}

export async function upsertSchool(viewer: SessionUser, input: SchoolInput) {
  const name = input.name.trim();
  const districtName = input.districtName.trim();
  const address = input.address.trim();
  if (!name || !districtName || !address) {
    throw new Error("School name, district, and address are required.");
  }

  const existing = await queryOne<{ id: number }>(
    "SELECT id FROM schools WHERE org_id = ? ORDER BY id ASC LIMIT 1",
    [viewer.orgId],
  );
  if (existing) {
    await query("UPDATE schools SET name = ?, district_name = ?, address = ? WHERE id = ?", [
      name,
      districtName,
      address,
      existing.id,
    ]);
    return;
  }

  await query(
    `
      INSERT INTO schools (org_id, name, district_name, address)
      VALUES (?, ?, ?, ?)
    `,
    [viewer.orgId, name, districtName, address],
  );
}

export async function createClassroom(viewer: SessionUser, input: ClassInput) {
  const name = input.name.trim();
  const subject = input.subject.trim();
  const gradeLevel = input.gradeLevel.trim();
  if (!name || !subject || !gradeLevel) {
    throw new Error("Class name, subject, and grade level are required.");
  }

  const legacyTeacherId = await ensureLegacyTeacherId(viewer.name, viewer.email);

  await query(
    `
      INSERT INTO classes (org_id, teacher_user_id, teacher_id, name, subject, grade_level)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [viewer.orgId, viewer.id, legacyTeacherId, name, subject, gradeLevel],
  );
}

export async function enrollStudent(viewer: SessionUser, input: StudentEnrollmentInput) {
  const studentName = input.studentName.trim();
  const gradeLevel = input.gradeLevel.trim();
  const email = input.email?.trim().toLowerCase() ?? "";
  if (!input.classId || !studentName || !gradeLevel) {
    throw new Error("Student name, grade level, and class are required.");
  }
  await assertClassInOrganization(viewer.orgId, input.classId);

  let linkedUserId: number | null = null;
  if (email) {
    const user = await queryOne<{ id: number; role: string }>(
      "SELECT id, role FROM app_users WHERE lower(email) = lower(?) AND org_id = ? LIMIT 1",
      [email, viewer.orgId],
    );
    if (user) {
      if (user.role !== "student") {
        throw new Error("That email belongs to a non-student account.");
      }
      linkedUserId = user.id;
    }
  }

  let student = linkedUserId
    ? await queryOne<{ id: number }>(
        "SELECT id FROM students WHERE org_id = ? AND user_id = ? LIMIT 1",
        [viewer.orgId, linkedUserId],
      )
    : null;

  if (!student) {
    student = await queryOne<{ id: number }>(
      `
        SELECT id
        FROM students
        WHERE org_id = ? AND lower(name) = lower(?) AND grade_level = ?
        LIMIT 1
      `,
      [viewer.orgId, studentName, gradeLevel],
    );
  }

  if (student) {
    await query(
      `
        UPDATE students
        SET name = ?, grade_level = ?, user_id = COALESCE(user_id, ?)
        WHERE id = ?
      `,
      [studentName, gradeLevel, linkedUserId, student.id],
    );
  } else {
    const result = await queryOne<{ id: number }>(
      `
        INSERT INTO students (org_id, user_id, name, grade_level)
        VALUES (?, ?, ?, ?)
        RETURNING id
      `,
      [viewer.orgId, linkedUserId, studentName, gradeLevel],
    );
    if (!result) {
      throw new Error("Unable to create student.");
    }
    student = { id: result.id };
  }

  await query("INSERT INTO enrollments (class_id, student_id) VALUES (?, ?) ON CONFLICT DO NOTHING", [
    input.classId,
    student.id,
  ]);

  await assignExistingAssessmentsToStudent(input.classId, student.id);
}

export async function createAssessment(viewer: SessionUser, input: AssessmentInput) {
  const title = input.title.trim();
  const questions = input.questions.map((question) => question.trim()).filter(Boolean);
  if (!input.classId || !title) {
    throw new Error("Assessment title and class are required.");
  }
  if (input.questionCount <= 0 || input.estimatedMinutes <= 0) {
    throw new Error("Question count and estimated minutes must be greater than zero.");
  }
  if (questions.length === 0) {
    throw new Error("Add at least one question to the assignment.");
  }
  await assertClassInOrganization(viewer.orgId, input.classId);

  const result = await queryOne<{ id: number }>(
    `
      INSERT INTO assessments (
        org_id, class_id, title, due_at, question_count, estimated_minutes, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      RETURNING id
    `,
    [
      viewer.orgId,
      input.classId,
      title,
      input.dueAt || null,
      input.questionCount,
      input.estimatedMinutes,
      input.status,
    ],
  );
  if (!result) {
    throw new Error("Unable to create assessment.");
  }

  const assessmentId = result.id;
  for (const [index, question] of questions.entries()) {
    await query(
      `
        INSERT INTO assessment_questions (assessment_id, prompt, position)
        VALUES (?, ?, ?)
      `,
      [assessmentId, question, index + 1],
    );
  }

  const students = await query<{ studentId: number }>(
    "SELECT student_id AS \"studentId\" FROM enrollments WHERE class_id = ?",
    [input.classId],
  );
  for (const student of students) {
    await query(
      `
        INSERT INTO assessment_progress (assessment_id, student_id, completed, mastery)
        VALUES (?, ?, false, 0)
        ON CONFLICT (assessment_id, student_id) DO NOTHING
      `,
      [assessmentId, student.studentId],
    );
  }
}

export async function submitStudentAnswers(viewer: SessionUser, input: StudentAnswerInput) {
  if (!input.progressId || input.answers.length === 0) {
    throw new Error("Submit at least one answer.");
  }

  const progress = await queryOne<{ id: number; studentId: number; assessmentId: number }>(
    `
      SELECT ap.id, ap.student_id AS "studentId", ap.assessment_id AS "assessmentId"
      FROM assessment_progress ap
      INNER JOIN assessments a ON a.id = ap.assessment_id
      WHERE ap.id = ? AND a.org_id = ?
      LIMIT 1
    `,
    [input.progressId, viewer.orgId],
  );
  if (!progress) {
    throw new Error("Assignment progress was not found.");
  }
  if (viewer.role === "student") {
    const ownedStudent = await queryOne<{ id: number }>(
      "SELECT id FROM students WHERE user_id = ? AND org_id = ? LIMIT 1",
      [viewer.id, viewer.orgId],
    );
    if (!ownedStudent || ownedStudent.id !== progress.studentId) {
      throw new Error("You can only submit your own answers.");
    }
  }

  const validQuestions = new Set(
    (
      await query<{ id: number }>(
        "SELECT id FROM assessment_questions WHERE assessment_id = ? ORDER BY position ASC",
        [progress.assessmentId],
      )
    ).map((question) => question.id),
  );

  const sanitized = input.answers
    .map((answer) => ({
      questionId: Number(answer.questionId),
      answer: answer.answer.trim(),
    }))
    .filter((answer) => validQuestions.has(answer.questionId) && answer.answer.length > 0);

  if (sanitized.length === 0) {
    throw new Error("Add at least one answer before submitting.");
  }

  for (const answer of sanitized) {
    await query(
      `
        INSERT INTO student_answers (progress_id, question_id, answer_text, submitted_at)
        VALUES (?, ?, ?, now())
        ON CONFLICT (progress_id, question_id)
        DO UPDATE SET answer_text = excluded.answer_text, submitted_at = now()
      `,
      [progress.id, answer.questionId, answer.answer],
    );
  }

  const totalQuestions = validQuestions.size;
  const answeredRow = await queryOne<{ total: number }>(
    "SELECT COUNT(*) AS total FROM student_answers WHERE progress_id = ?",
    [progress.id],
  );
  const answeredCount = answeredRow?.total ?? 0;
  const mastery =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  await query(
    `
      UPDATE assessment_progress
      SET completed = ?, mastery = ?, submitted_at = now()
      WHERE id = ?
    `,
    [answeredCount >= totalQuestions, mastery, progress.id],
  );
}

export async function saveAttendance(viewer: SessionUser, input: AttendanceInput) {
  if (!input.classId || !input.studentId || !input.attendanceDate) {
    throw new Error("Class, student, and attendance date are required.");
  }
  await assertClassInOrganization(viewer.orgId, input.classId);
  await assertStudentInOrganization(viewer.orgId, input.studentId);

  await query(
    `
      INSERT INTO attendance_records (org_id, class_id, student_id, attendance_date, status)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (class_id, student_id, attendance_date)
      DO UPDATE SET org_id = excluded.org_id, status = excluded.status
    `,
    [viewer.orgId, input.classId, input.studentId, input.attendanceDate, input.status],
  );
}

export async function createMessage(viewer: SessionUser, input: MessageInput) {
  if (!input.studentId || !input.subject.trim() || !input.body.trim()) {
    throw new Error("Student, subject, and message body are required.");
  }
  await assertStudentInOrganization(viewer.orgId, input.studentId);

  await query(
    `
      INSERT INTO messages (org_id, student_id, subject, body)
      VALUES (?, ?, ?, ?)
    `,
    [viewer.orgId, input.studentId, input.subject.trim(), input.body.trim()],
  );
}

export async function createIntervention(viewer: SessionUser, input: InterventionInput) {
  if (!input.studentId || !input.classId || !input.title.trim() || !input.detail.trim()) {
    throw new Error("Student, class, title, and detail are required.");
  }
  await assertStudentInOrganization(viewer.orgId, input.studentId);
  await assertClassInOrganization(viewer.orgId, input.classId);

  await query(
    `
      INSERT INTO interventions (org_id, student_id, class_id, title, detail, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [viewer.orgId, input.studentId, input.classId, input.title.trim(), input.detail.trim(), input.status],
  );
}

export async function createExport(viewer: SessionUser, input: ExportInput) {
  if (!input.title.trim() || !input.section.trim()) {
    throw new Error("Export title and section are required.");
  }

  await query(
    `
      INSERT INTO export_logs (org_id, created_by_user_id, title, section)
      VALUES (?, ?, ?, ?)
    `,
    [viewer.orgId, viewer.id, input.title.trim(), input.section.trim()],
  );
}

export async function toggleStudentAssignment(viewer: SessionUser, progressId: number) {
  const current = await queryOne<{ completed: boolean }>(
    `
      SELECT ap.completed
      FROM assessment_progress ap
      INNER JOIN assessments a ON a.id = ap.assessment_id
      INNER JOIN students s ON s.id = ap.student_id
      WHERE ap.id = ? AND a.org_id = ? AND s.org_id = ?
      LIMIT 1
    `,
    [progressId, viewer.orgId, viewer.orgId],
  );
  if (!current) {
    throw new Error("Assignment progress was not found.");
  }
  await query("UPDATE assessment_progress SET completed = ? WHERE id = ?", [
    !current.completed,
    progressId,
  ]);
}

export async function boostStudentGoal(viewer: SessionUser, studentId: number, subject: string) {
  await assertStudentInOrganization(viewer.orgId, studentId);

  const target = await queryOne<{ id: number }>(
    `
      SELECT ap.id
      FROM assessment_progress ap
      INNER JOIN assessments a ON a.id = ap.assessment_id
      INNER JOIN classes c ON c.id = a.class_id
      WHERE ap.student_id = ? AND a.org_id = ? AND c.subject = ?
      ORDER BY ap.completed ASC, ap.id DESC
      LIMIT 1
    `,
    [studentId, viewer.orgId, subject],
  );
  if (!target) {
    throw new Error("No matching goal record was found for that subject.");
  }

  await query(
    "UPDATE assessment_progress SET mastery = LEAST(100, mastery + 10) WHERE id = ?",
    [target.id],
  );
}

async function assertStudentInOrganization(orgId: number, studentId: number) {
  const student = await queryOne<{ id: number }>(
    "SELECT id FROM students WHERE id = ? AND org_id = ? LIMIT 1",
    [studentId, orgId],
  );
  if (!student) {
    throw new Error("Selected student was not found.");
  }
}

async function assertClassInOrganization(orgId: number, classId: number) {
  const classroom = await queryOne<{ id: number }>(
    "SELECT id FROM classes WHERE id = ? AND org_id = ? LIMIT 1",
    [classId, orgId],
  );
  if (!classroom) {
    throw new Error("Selected class was not found.");
  }
}

async function assignExistingAssessmentsToStudent(classId: number, studentId: number) {
  const assessments = await query<{ id: number }>(
    `
      SELECT id
      FROM assessments
      WHERE class_id = ?
      ORDER BY id ASC
    `,
    [classId],
  );

  for (const assessment of assessments) {
    await query(
      `
        INSERT INTO assessment_progress (assessment_id, student_id, completed, mastery)
        VALUES (?, ?, false, 0)
        ON CONFLICT (assessment_id, student_id) DO NOTHING
      `,
      [assessment.id, studentId],
    );
  }
}

async function ensureLegacyTeacherId(name: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name.trim();

  const existing = await queryOne<{ id: number }>(
    "SELECT id FROM teachers WHERE lower(email) = lower(?) LIMIT 1",
    [normalizedEmail],
  );

  if (existing) {
    await query("UPDATE teachers SET name = ?, email = ? WHERE id = ?", [
      normalizedName,
      normalizedEmail,
      existing.id,
    ]);
    return existing.id;
  }

  const result = await queryOne<{ id: number }>(
    "INSERT INTO teachers (name, email) VALUES (?, ?) RETURNING id",
    [normalizedName, normalizedEmail],
  );
  if (!result) {
    throw new Error("Unable to create teacher.");
  }
  return result.id;
}

async function buildAnalytics(
  orgId: number,
  totalClasses: number,
  totalStudents: number,
  assessments: AssessmentRecord[],
): Promise<AnalyticsSummary> {
  const attendance =
    (await queryOne<{ presentCount: number; totalCount: number }>(
      `
        SELECT
          SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS "presentCount",
          COUNT(*) AS "totalCount"
        FROM attendance_records
        WHERE org_id = ?
      `,
      [orgId],
    )) ?? { presentCount: 0, totalCount: 0 };

  const completion =
    (await queryOne<{ completedCount: number; totalCount: number }>(
      `
        SELECT
          SUM(CASE WHEN ap.completed = true THEN 1 ELSE 0 END) AS "completedCount",
          COUNT(*) AS "totalCount"
        FROM assessment_progress ap
        INNER JOIN assessments a ON a.id = ap.assessment_id
        WHERE a.org_id = ?
      `,
      [orgId],
    )) ?? { completedCount: 0, totalCount: 0 };

  return {
    totalClasses,
    totalStudents,
    totalAssessments: assessments.length,
    publishedAssessments: assessments.filter((item) => item.status === "Published").length,
    attendanceRate:
      attendance.totalCount > 0
        ? Math.round((attendance.presentCount / attendance.totalCount) * 100)
        : 0,
    completionRate:
      completion.totalCount > 0
        ? Math.round((completion.completedCount / completion.totalCount) * 100)
        : 0,
  };
}

function buildStudentGoals(assignments: StudentAssignment[]): StudentGoal[] {
  const grouped = new Map<string, { totalMastery: number; count: number; pendingAssignments: number }>();
  for (const assignment of assignments) {
    const current = grouped.get(assignment.subject) ?? {
      totalMastery: 0,
      count: 0,
      pendingAssignments: 0,
    };
    current.totalMastery += assignment.mastery;
    current.count += 1;
    if (!assignment.completed) {
      current.pendingAssignments += 1;
    }
    grouped.set(assignment.subject, current);
  }

  return Array.from(grouped.entries()).map(([subject, value]) => ({
    subject,
    current: value.count > 0 ? Math.round(value.totalMastery / value.count) : 0,
    target: 80,
    pendingAssignments: value.pendingAssignments,
  }));
}

async function listAssessmentQuestions(assessmentId: number): Promise<AssessmentQuestionRecord[]> {
  return query<AssessmentQuestionRecord>(
    `
      SELECT id, prompt, position
      FROM assessment_questions
      WHERE assessment_id = ?
      ORDER BY position ASC, id ASC
    `,
    [assessmentId],
  );
}

async function listAssessmentSubmissions(assessmentId: number): Promise<AssessmentSubmissionRecord[]> {
  const submissions = await query<{
    progressId: number;
    studentId: number;
    studentName: string;
    completed: boolean;
    mastery: number;
    submittedAt: string | null;
  }>(
    `
      SELECT
        ap.id AS "progressId",
        s.id AS "studentId",
        s.name AS "studentName",
        ap.completed,
        ap.mastery,
        ap.submitted_at AS "submittedAt"
      FROM assessment_progress ap
      INNER JOIN students s ON s.id = ap.student_id
      WHERE ap.assessment_id = ?
      ORDER BY ap.submitted_at DESC, s.name ASC
    `,
    [assessmentId],
  );

  return Promise.all(
    submissions.map(async (submission) => ({
      progressId: submission.progressId,
      studentId: submission.studentId,
      studentName: submission.studentName,
      completed: Boolean(submission.completed),
      mastery: submission.mastery,
      submittedAt: submission.submittedAt ? formatDateTime(submission.submittedAt) : null,
      answers: await listSubmissionAnswers(submission.progressId),
    })),
  );
}

async function listSubmissionAnswers(progressId: number) {
  return query<{
    questionId: number;
    prompt: string;
    answer: string;
  }>(
    `
      SELECT
        q.id AS "questionId",
        q.prompt,
        COALESCE(sa.answer_text, '') AS "answer"
      FROM assessment_progress ap
      INNER JOIN assessment_questions q ON q.assessment_id = ap.assessment_id
      LEFT JOIN student_answers sa ON sa.progress_id = ap.id AND sa.question_id = q.id
      WHERE ap.id = ?
      ORDER BY q.position ASC, q.id ASC
    `,
    [progressId],
  );
}

async function listStudentQuestions(progressId: number) {
  const questions = await query<{
    id: number;
    prompt: string;
    position: number;
    answer: string | null;
  }>(
    `
      SELECT
        q.id,
        q.prompt,
        q.position,
        sa.answer_text AS answer
      FROM assessment_progress ap
      INNER JOIN assessment_questions q ON q.assessment_id = ap.assessment_id
      LEFT JOIN student_answers sa ON sa.question_id = q.id AND sa.progress_id = ap.id
      WHERE ap.id = ?
      ORDER BY q.position ASC, q.id ASC
    `,
    [progressId],
  );

  return questions.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    position: question.position,
    answer: question.answer ?? "",
  }));
}

function buildCoachTips(assignments: StudentAssignment[], goals: StudentGoal[]): StudentCoachTip[] {
  const tips: StudentCoachTip[] = [];
  const pending = assignments.filter((item) => !item.completed);
  const lowest = goals.slice().sort((left, right) => left.current - right.current)[0];

  if (pending[0]) {
    tips.push({
      id: "due-first",
      title: `Start with ${pending[0].title}`,
      detail: `${pending[0].subject} is the nearest live task. Finishing the earliest real assignment lowers workload fastest.`,
    });
  }
  if (lowest) {
    tips.push({
      id: "goal-focus",
      title: `Focus on ${lowest.subject}`,
      detail: `${lowest.subject} is currently at ${lowest.current}% against an 80% target, so this is the best next study investment.`,
    });
  }
  if (pending.length > 1) {
    tips.push({
      id: "single-sprint",
      title: "Use one sprint before switching tasks",
      detail: `${pending.length} assignments are still open. A focused sprint should help you finish one fully before context switching.`,
    });
  }
  return tips;
}
