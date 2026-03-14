"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { RoleBadge, type WorkspaceSection } from "@/components/classly-ui";
import type { TeacherWorkspaceData } from "@/lib/classly-types";

type Props = {
  initialData: TeacherWorkspaceData;
  currentSection: WorkspaceSection;
  readOnly?: boolean;
};

export function TeacherAssessmentWorkspace({
  initialData,
  currentSection,
  readOnly = false,
}: Props) {
  const [workspace, setWorkspace] = useState(initialData);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [teacherForm, setTeacherForm] = useState({
    name: initialData.activeTeacher?.name ?? "",
    email: initialData.activeTeacher?.email ?? "",
  });
  const [schoolForm, setSchoolForm] = useState({
    name: initialData.school?.name ?? "",
    districtName: initialData.school?.districtName ?? "",
    address: initialData.school?.address ?? "",
  });
  const [classForm, setClassForm] = useState({ name: "", subject: "", gradeLevel: "" });
  const [studentForm, setStudentForm] = useState({
    classId: initialData.classrooms[0]?.id ? String(initialData.classrooms[0].id) : "",
    studentName: "",
    gradeLevel: "",
    email: "",
  });
  const [assessmentForm, setAssessmentForm] = useState({
    classId: initialData.classrooms[0]?.id ? String(initialData.classrooms[0].id) : "",
    title: "",
    dueAt: "",
    estimatedMinutes: "20",
    questionsText: "",
  });
  const [attendanceForm, setAttendanceForm] = useState({
    classId: initialData.classrooms[0]?.id ? String(initialData.classrooms[0].id) : "",
    studentId: initialData.students[0]?.id ? String(initialData.students[0].id) : "",
    attendanceDate: new Date().toISOString().slice(0, 10),
    status: "Present",
  });
  const [messageForm, setMessageForm] = useState({
    studentId: initialData.students[0]?.id ? String(initialData.students[0].id) : "",
    subject: "",
    body: "",
  });
  const [interventionForm, setInterventionForm] = useState({
    studentId: initialData.students[0]?.id ? String(initialData.students[0].id) : "",
    classId: initialData.classrooms[0]?.id ? String(initialData.classrooms[0].id) : "",
    title: "",
    detail: "",
  });
  const [exportTitle, setExportTitle] = useState("");

  const statItems = useMemo(
    () => [
      ["Classes", String(workspace.analytics.totalClasses)],
      ["Students", String(workspace.analytics.totalStudents)],
      ["Assessments", String(workspace.analytics.totalAssessments)],
      ["Attendance", `${workspace.analytics.attendanceRate}%`],
      ["Completion", `${workspace.analytics.completionRate}%`],
    ],
    [workspace.analytics],
  );

  async function refreshWorkspace() {
    const response = await fetch("/api/classly/teacher/workspace", { cache: "no-store" });
    const data = (await response.json()) as TeacherWorkspaceData;
    setWorkspace(data);
  }

  function submit(
    endpoint: string,
    payload: Record<string, string | number | string[]>,
    successMessage: string,
    onSuccess?: () => void,
  ) {
    startTransition(async () => {
      setMessage(null);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setMessage(result.error ?? "Request failed.");
        return;
      }
      await refreshWorkspace();
      onSuccess?.();
      setMessage(successMessage);
    });
  }

  if (currentSection === "dashboard") {
    return (
      <div className="space-y-6">
        {message ? <Notice message={message} /> : null}
        <div className="grid gap-6 md:grid-cols-5">
          {statItems.map(([label, value]) => (
            <StatCard key={label} label={label} value={value} />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <ChartCard
            title="Daily task progress"
            subtitle="Submission vs. target for the last 8 class days."
          >
            <BarChart
              items={[
                { label: "Mon", primary: 72, secondary: 54 },
                { label: "Tue", primary: 61, secondary: 46 },
                { label: "Wed", primary: 88, secondary: 62 },
                { label: "Thu", primary: 77, secondary: 58 },
                { label: "Fri", primary: 93, secondary: 70 },
                { label: "Mon", primary: 84, secondary: 59 },
                { label: "Tue", primary: 90, secondary: 66 },
                { label: "Wed", primary: 96, secondary: 72 },
              ]}
            />
          </ChartCard>
          <div className="grid gap-6">
            <ChartCard title="Learner mood snapshot" subtitle="Self-check sentiment this week.">
              <DonutChart
                items={[
                  { label: "Confident", value: 62, color: "#3B82F6" },
                  { label: "Neutral", value: 28, color: "#93C5FD" },
                  { label: "Needs help", value: 10, color: "#FCA5A5" },
                ]}
              />
            </ChartCard>
            <BannerCard
              title="Class energy boost"
              body="Celebrate three learners who hit their mastery streak today."
              meta="Suggested for Grade 8 Math"
            />
          </div>
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <Card title={readOnly ? "Teacher snapshot" : "Teacher connection"}>
            <Field label="Teacher name">
              <input
                value={teacherForm.name}
                onChange={(event) =>
                  setTeacherForm((current) => ({ ...current, name: event.target.value }))
                }
                disabled={readOnly}
                className="input"
              />
            </Field>
            <Field label="Teacher email">
              <input
                value={teacherForm.email}
                onChange={(event) =>
                  setTeacherForm((current) => ({ ...current, email: event.target.value }))
                }
                disabled={readOnly}
                className="input"
              />
            </Field>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() => submit("/api/classly/teacher/connect", teacherForm, "Teacher saved.")}
              >
                Save teacher
              </ActionButton>
            ) : null}
          </Card>
            <ListCard
              title="Recent activity"
              emptyMessage="No database activity yet."
            items={[
              {
                title: "Student signup code",
                detail: workspace.viewer.organizationSlug,
                badge: "Live",
              },
              { title: `${workspace.classrooms.length} classes`, detail: "Live class records" },
              { title: `${workspace.students.length} students`, detail: "Linked users" },
              { title: `${workspace.assessments.length} assessments`, detail: "Generated assignments" },
              { title: `${workspace.interventions.length} interventions`, detail: "Support tracking" },
            ]}
          />
        </div>
      </div>
    );
  }

  if (currentSection === "schools") {
    return (
      <TwoColumn
        message={message}
        form={
          <Card title="School profile">
            <Field label="School name">
              <input
                value={schoolForm.name}
                onChange={(event) =>
                  setSchoolForm((current) => ({ ...current, name: event.target.value }))
                }
                disabled={readOnly}
                className="input"
              />
            </Field>
            <Field label="District">
              <input
                value={schoolForm.districtName}
                onChange={(event) =>
                  setSchoolForm((current) => ({ ...current, districtName: event.target.value }))
                }
                disabled={readOnly}
                className="input"
              />
            </Field>
            <Field label="Address">
              <textarea
                rows={4}
                value={schoolForm.address}
                onChange={(event) =>
                  setSchoolForm((current) => ({ ...current, address: event.target.value }))
                }
                disabled={readOnly}
                className="input"
              />
            </Field>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() => submit("/api/classly/teacher/school", schoolForm, "School saved.")}
              >
                Save school
              </ActionButton>
            ) : null}
          </Card>
        }
        list={
          <ListCard
            title="Current school"
            emptyMessage="No school profile saved yet."
            items={
              workspace.school
                ? [{ title: workspace.school.name, detail: `${workspace.school.districtName} - ${workspace.school.address}` }]
                : []
            }
          />
        }
      />
    );
  }

  if (currentSection === "classes") {
    return (
      <TwoColumn
        message={message}
        form={
          <Card title="Create class">
            <Field label="Class name">
              <input value={classForm.name} onChange={(event) => setClassForm((c) => ({ ...c, name: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Subject">
              <input value={classForm.subject} onChange={(event) => setClassForm((c) => ({ ...c, subject: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Grade level">
              <input value={classForm.gradeLevel} onChange={(event) => setClassForm((c) => ({ ...c, gradeLevel: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() =>
                  submit("/api/classly/teacher/classes", classForm, "Class saved.", () =>
                    setClassForm({ name: "", subject: "", gradeLevel: "" }),
                  )
                }
              >
                Save class
              </ActionButton>
            ) : null}
          </Card>
        }
        list={
          <ListCard
            title="Class directory"
            emptyMessage="No classes created yet."
            items={workspace.classrooms.map((item) => ({
              title: item.name,
              detail: `${item.subject} - ${item.gradeLevel} - ${item.rosterCount} students`,
            }))}
          />
        }
      />
    );
  }

  if (currentSection === "users") {
    const items = [
      ...(workspace.activeTeacher
        ? [{ title: workspace.activeTeacher.name, detail: `Teacher - ${workspace.activeTeacher.email}`, badge: "Connected" }]
        : []),
      ...workspace.students.map((item) => ({
        title: item.name,
        detail: `${item.gradeLevel} - ${item.classCount} class connections${item.email ? ` - ${item.email}` : ""}`,
        badge: item.invited ? "Linked" : undefined,
      })),
    ];
    return (
      <TwoColumn
        message={message}
        form={
          <Card title="Connect student">
            <Field label="Class">
              <select value={studentForm.classId} onChange={(event) => setStudentForm((c) => ({ ...c, classId: event.target.value }))} disabled={readOnly} className="input">
                <option value="">Select class</option>
                {workspace.classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>{classroom.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Student name">
              <input value={studentForm.studentName} onChange={(event) => setStudentForm((c) => ({ ...c, studentName: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Grade level">
              <input value={studentForm.gradeLevel} onChange={(event) => setStudentForm((c) => ({ ...c, gradeLevel: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Student email (optional)">
              <input value={studentForm.email} onChange={(event) => setStudentForm((c) => ({ ...c, email: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() =>
                  submit(
                    "/api/classly/teacher/enrollments",
                    {
                      classId: Number(studentForm.classId),
                      studentName: studentForm.studentName,
                      gradeLevel: studentForm.gradeLevel,
                      email: studentForm.email,
                    },
                    "Student linked.",
                    () =>
                      setStudentForm((current) => ({
                        ...current,
                        studentName: "",
                        gradeLevel: "",
                        email: "",
                      })),
                  )
                }
              >
                Connect student
              </ActionButton>
            ) : null}
          </Card>
        }
        list={<ListCard title="User directory" emptyMessage="No users connected yet." items={items} />}
      />
    );
  }

  if (currentSection === "assessments") {
    return (
      <TwoColumn
        message={message}
        form={
          <Card title="Create assessment">
            <Field label="Class">
              <select value={assessmentForm.classId} onChange={(event) => setAssessmentForm((c) => ({ ...c, classId: event.target.value }))} disabled={readOnly} className="input">
                <option value="">Select class</option>
                {workspace.classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>{classroom.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Title">
              <input value={assessmentForm.title} onChange={(event) => setAssessmentForm((c) => ({ ...c, title: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Due date">
              <input type="datetime-local" value={assessmentForm.dueAt} onChange={(event) => setAssessmentForm((c) => ({ ...c, dueAt: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Assignment questions">
              <textarea
                rows={6}
                value={assessmentForm.questionsText}
                onChange={(event) =>
                  setAssessmentForm((c) => ({ ...c, questionsText: event.target.value }))
                }
                disabled={readOnly}
                placeholder={"1. What strategy did you use?\n2. Show your reasoning.\n3. Explain your final answer."}
                className="input"
              />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.1rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                {assessmentForm.questionsText
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean).length}{" "}
                questions ready
              </div>
              <Field label="Minutes">
                <input value={assessmentForm.estimatedMinutes} onChange={(event) => setAssessmentForm((c) => ({ ...c, estimatedMinutes: event.target.value }))} disabled={readOnly} className="input" />
              </Field>
            </div>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() =>
                  submit(
                    "/api/classly/teacher/assessments",
                    {
                      classId: Number(assessmentForm.classId),
                      title: assessmentForm.title,
                      dueAt: assessmentForm.dueAt,
                      questionCount: assessmentForm.questionsText
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean).length,
                      estimatedMinutes: Number(assessmentForm.estimatedMinutes),
                      status: "Published",
                      questions: assessmentForm.questionsText
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean),
                    },
                    "Assessment saved.",
                    () =>
                      setAssessmentForm((current) => ({
                        ...current,
                        title: "",
                        dueAt: "",
                        questionsText: "",
                      })),
                  )
                }
              >
                Save assessment
              </ActionButton>
            ) : null}
          </Card>
        }
        list={
          <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
            <p className="text-sm font-semibold text-slate-950">Assessment review</p>
            <div className="mt-4 space-y-4">
              {workspace.assessments.length > 0 ? (
                workspace.assessments.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950">{item.title}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          {item.classroomLabel} - {item.dueLabel} - {item.questionCount} questions
                          {" - "}
                          {item.assignedCount} assigned
                        </p>
                      </div>
                      <RoleBadge tone={item.status === "Published" ? "emerald" : "amber"}>
                        {item.status}
                      </RoleBadge>
                    </div>

                    <div className="mt-4 rounded-[1rem] border border-slate-200 bg-white px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                        Questions
                      </p>
                      <div className="mt-3 space-y-2">
                        {item.questions?.map((question) => (
                          <p key={question.id} className="text-sm text-slate-600">
                            {question.position}. {question.prompt}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      {item.submissions && item.submissions.length > 0 ? (
                        item.submissions.map((submission) => (
                          <details
                            key={submission.progressId}
                            className="rounded-[1rem] border border-slate-200 bg-white px-4 py-4"
                          >
                            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="font-semibold text-slate-950">
                                  {submission.studentName}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                  {submission.completed ? "Completed" : "In progress"} - mastery{" "}
                                  {submission.mastery}%
                                  {submission.submittedAt
                                    ? ` - submitted ${submission.submittedAt}`
                                    : ""}
                                </p>
                              </div>
                              <RoleBadge tone={submission.completed ? "emerald" : "amber"}>
                                {submission.completed ? "Submitted" : "Draft"}
                              </RoleBadge>
                            </summary>
                            <div className="mt-4 space-y-3">
                              {submission.answers.some((answer) => answer.answer.trim()) ? (
                                submission.answers.map((answer) => (
                                  <div
                                    key={`${submission.progressId}-${answer.questionId}`}
                                    className="rounded-[0.9rem] border border-slate-200 bg-slate-50 px-4 py-3"
                                  >
                                    <p className="text-sm font-medium text-slate-700">
                                      {answer.prompt}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">
                                      {answer.answer.trim() || "No answer submitted yet."}
                                    </p>
                                  </div>
                                ))
                              ) : (
                                <div className="rounded-[0.9rem] border border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">
                                  No answers submitted yet.
                                </div>
                              )}
                            </div>
                          </details>
                        ))
                      ) : (
                        <div className="rounded-[1rem] border border-dashed border-slate-200 bg-white px-4 py-4 text-sm text-slate-500">
                          No student submissions yet.
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[1.2rem] border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                  No assessments created yet.
                </div>
              )}
            </div>
          </section>
        }
      />
    );
  }

  if (currentSection === "attendance") {
    return (
      <TwoColumn
        message={message}
        form={
          <Card title="Record attendance">
            <Field label="Class">
              <select value={attendanceForm.classId} onChange={(event) => setAttendanceForm((c) => ({ ...c, classId: event.target.value }))} disabled={readOnly} className="input">
                <option value="">Select class</option>
                {workspace.classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>{classroom.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Student">
              <select value={attendanceForm.studentId} onChange={(event) => setAttendanceForm((c) => ({ ...c, studentId: event.target.value }))} disabled={readOnly} className="input">
                <option value="">Select student</option>
                {workspace.students.map((student) => (
                  <option key={student.id} value={student.id}>{student.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input type="date" value={attendanceForm.attendanceDate} onChange={(event) => setAttendanceForm((c) => ({ ...c, attendanceDate: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Status">
              <select value={attendanceForm.status} onChange={(event) => setAttendanceForm((c) => ({ ...c, status: event.target.value }))} disabled={readOnly} className="input">
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
              </select>
            </Field>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() =>
                  submit(
                    "/api/classly/teacher/attendance",
                    { classId: Number(attendanceForm.classId), studentId: Number(attendanceForm.studentId), attendanceDate: attendanceForm.attendanceDate, status: attendanceForm.status },
                    "Attendance saved.",
                  )
                }
              >
                Save attendance
              </ActionButton>
            ) : null}
          </Card>
        }
        list={<ListCard title="Attendance history" emptyMessage="No attendance records yet." items={workspace.attendance.map((item) => ({ title: `${item.studentName} - ${item.status}`, detail: `${item.className} - ${item.attendanceDate}` }))} />}
      />
    );
  }

  if (currentSection === "messages") {
    return (
      <TwoColumn
        message={message}
        form={
          <Card title="Send message">
            <Field label="Student">
              <select value={messageForm.studentId} onChange={(event) => setMessageForm((c) => ({ ...c, studentId: event.target.value }))} disabled={readOnly} className="input">
                <option value="">Select student</option>
                {workspace.students.map((student) => (
                  <option key={student.id} value={student.id}>{student.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Subject">
              <input value={messageForm.subject} onChange={(event) => setMessageForm((c) => ({ ...c, subject: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Body">
              <textarea rows={5} value={messageForm.body} onChange={(event) => setMessageForm((c) => ({ ...c, body: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() =>
                  submit(
                    "/api/classly/teacher/messages",
                    { studentId: Number(messageForm.studentId), subject: messageForm.subject, body: messageForm.body },
                    "Message saved.",
                    () => setMessageForm((current) => ({ ...current, subject: "", body: "" })),
                  )
                }
              >
                Save message
              </ActionButton>
            ) : null}
          </Card>
        }
        list={<ListCard title="Message history" emptyMessage="No messages yet." items={workspace.messages.map((item) => ({ title: `${item.recipientName} - ${item.subject}`, detail: `${item.createdAt} - ${item.body}` }))} />}
      />
    );
  }

  if (currentSection === "interventions") {
    return (
      <TwoColumn
        message={message}
        form={
          <Card title="Create intervention">
            <Field label="Student">
              <select value={interventionForm.studentId} onChange={(event) => setInterventionForm((c) => ({ ...c, studentId: event.target.value }))} disabled={readOnly} className="input">
                <option value="">Select student</option>
                {workspace.students.map((student) => (
                  <option key={student.id} value={student.id}>{student.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Class">
              <select value={interventionForm.classId} onChange={(event) => setInterventionForm((c) => ({ ...c, classId: event.target.value }))} disabled={readOnly} className="input">
                <option value="">Select class</option>
                {workspace.classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>{classroom.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Title">
              <input value={interventionForm.title} onChange={(event) => setInterventionForm((c) => ({ ...c, title: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            <Field label="Detail">
              <textarea rows={4} value={interventionForm.detail} onChange={(event) => setInterventionForm((c) => ({ ...c, detail: event.target.value }))} disabled={readOnly} className="input" />
            </Field>
            {!readOnly ? (
              <ActionButton
                disabled={isPending}
                onClick={() =>
                  submit(
                    "/api/classly/teacher/interventions",
                    { studentId: Number(interventionForm.studentId), classId: Number(interventionForm.classId), title: interventionForm.title, detail: interventionForm.detail, status: "Open" },
                    "Intervention saved.",
                    () => setInterventionForm((current) => ({ ...current, title: "", detail: "" })),
                  )
                }
              >
                Save intervention
              </ActionButton>
            ) : null}
          </Card>
        }
        list={<ListCard title="Intervention log" emptyMessage="No interventions yet." items={workspace.interventions.map((item) => ({ title: `${item.studentName} - ${item.title}`, detail: `${item.className} - ${item.status} - ${item.detail}` }))} />}
      />
    );
  }

  if (currentSection === "analytics") {
    return (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Published assessments" value={String(workspace.analytics.publishedAssessments)} />
        <StatCard label="Attendance rate" value={`${workspace.analytics.attendanceRate}%`} />
        <StatCard label="Completion rate" value={`${workspace.analytics.completionRate}%`} />
        <ListCard title="Class performance" emptyMessage="No classes yet." items={workspace.classrooms.map((item) => ({ title: item.name, detail: `${item.subject} - ${item.rosterCount} students` }))} />
        <ListCard title="Assessment status" emptyMessage="No assessments yet." items={workspace.assessments.map((item) => ({ title: item.title, detail: `${item.status} - ${item.assignedCount} assigned`, badge: item.status }))} />
        <ListCard title="Intervention load" emptyMessage="No interventions yet." items={workspace.interventions.map((item) => ({ title: item.studentName, detail: `${item.title} - ${item.status}` }))} />
      </div>
    );
  }

  return (
    <TwoColumn
      message={message}
      form={
        <Card title={currentSection === "reports" ? "Generate report snapshot" : "Create export log"}>
          <Field label="Export title">
            <input value={exportTitle} onChange={(event) => setExportTitle(event.target.value)} disabled={readOnly} className="input" />
          </Field>
          {!readOnly ? (
            <ActionButton
              disabled={isPending}
              onClick={() =>
                submit(
                  "/api/classly/teacher/exports",
                  { title: exportTitle, section: currentSection },
                  "Export record saved.",
                  () => setExportTitle(""),
                )
              }
            >
              Save export
            </ActionButton>
          ) : null}
          <div className="space-y-2 text-sm text-slate-600">
            <p>{workspace.analytics.totalStudents} students in live roster</p>
            <p>{workspace.analytics.totalAssessments} assessments in database</p>
            <p>{workspace.analytics.completionRate}% assignment completion rate</p>
          </div>
        </Card>
      }
      list={<ListCard title="Export history" emptyMessage="No export records yet." items={workspace.exports.map((item) => ({ title: item.title, detail: `${item.section} - ${item.createdAt}` }))} />}
    />
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-950">{title}</p>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
          Weekly
        </span>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function BarChart({
  items,
}: {
  items: { label: string; primary: number; secondary: number }[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[color:var(--primary)]" />
          Submitted
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-slate-200" />
          Target
        </span>
      </div>
      <div className="grid grid-cols-8 items-end gap-3">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2">
            <div className="flex h-28 items-end gap-1">
              <div
                className="w-3 rounded-full bg-slate-200"
                style={{ height: `${item.secondary}%` }}
              />
              <div
                className="w-3 rounded-full bg-[color:var(--primary)]"
                style={{ height: `${item.primary}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-400">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({
  items,
}: {
  items: { label: string; value: number; color: string }[];
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const segments = items
    .reduce(
      (acc, item) => {
        const start = acc.offset;
        const end = start + (item.value / total) * 360;
        return {
          offset: end,
          segments: [...acc.segments, `${item.color} ${start}deg ${end}deg`],
        };
      },
      { offset: 0, segments: [] as string[] },
    )
    .segments.join(", ");

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="grid h-32 w-32 place-items-center rounded-full"
        style={{ background: `conic-gradient(${segments})` }}
      >
        <div className="grid h-20 w-20 place-items-center rounded-full bg-white text-xl font-semibold text-slate-950">
          {items[0]?.value ?? 0}%
        </div>
      </div>
      <div className="grid gap-2 text-xs text-slate-500">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
            <span className="font-semibold text-slate-600">{item.label}</span>
            <span>{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BannerCard({
  title,
  body,
  meta,
}: {
  title: string;
  body: string;
  meta: string;
}) {
  return (
    <section className="relative overflow-hidden rounded-[1.6rem] border border-[color:var(--primary-soft-border)] bg-[linear-gradient(135deg,#fff3df,#ffe6c3)] p-5">
      <div className="absolute -right-4 -top-6 h-24 w-24 rounded-full bg-white/40 blur-2xl" />
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-white/70 p-3 shadow-[0_10px_30px_rgba(232,147,40,0.16)]">
          <Image src="/classly-logo.svg" alt="Classly mascot" width={44} height={44} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-950">{title}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--primary-strong)]">
            {meta}
          </p>
        </div>
      </div>
    </section>
  );
}

function TwoColumn({
  message,
  form,
  list,
}: {
  message: string | null;
  form: React.ReactNode;
  list: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      {message ? <Notice message={message} /> : null}
      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        {form}
        {list}
      </div>
    </div>
  );
}

function Notice({ message }: { message: string }) {
  return (
    <div className="rounded-[1.4rem] border border-[color:var(--primary-soft-border)] bg-[color:var(--primary-soft)] px-4 py-3 text-sm font-medium text-[color:var(--primary-strong)]">
      {message}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function ActionButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="rounded-full bg-[color:var(--primary)] px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(232,147,40,0.2)] transition hover:brightness-95 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] border border-slate-200 bg-white px-4 py-4">
      <p className="text-2xl font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

function ListCard({
  title,
  emptyMessage,
  items,
}: {
  title: string;
  emptyMessage: string;
  items: { title: string; detail: string; badge?: string }[];
}) {
  return (
    <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <div className="mt-4 space-y-3">
        {items.length > 0 ? (
          items.map((item) => (
            <div key={`${item.title}-${item.detail}`} className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-950">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">{item.detail}</p>
                </div>
                {item.badge ? (
                  <RoleBadge tone={item.badge === "Published" || item.badge === "Connected" ? "emerald" : "amber"}>
                    {item.badge}
                  </RoleBadge>
                ) : null}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-[1.2rem] border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
            {emptyMessage}
          </div>
        )}
      </div>
    </section>
  );
}
