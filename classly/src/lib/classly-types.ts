import type { RoleId } from "@/lib/classly-data";

export type SessionUser = {
  id: number;
  orgId: number;
  organizationName: string;
  organizationSlug: string;
  role: RoleId;
  name: string;
  email: string;
};

export type TeacherProfile = {
  id: number;
  name: string;
  email: string;
};

export type SchoolRecord = {
  id: number;
  name: string;
  districtName: string;
  address: string;
};

export type ClassroomRecord = {
  id: number;
  name: string;
  subject: string;
  gradeLevel: string;
  rosterCount: number;
};

export type StudentRecord = {
  id: number;
  name: string;
  gradeLevel: string;
  classCount: number;
  email?: string | null;
  invited: boolean;
};

export type AssessmentRecord = {
  id: number;
  title: string;
  classId: number;
  classroomLabel: string;
  dueLabel: string;
  status: "Draft" | "Published";
  questionCount: number;
  estimatedMinutes: number;
  assignedCount: number;
  questions?: AssessmentQuestionRecord[];
  submissions?: AssessmentSubmissionRecord[];
};

export type AssessmentQuestionRecord = {
  id: number;
  prompt: string;
  position: number;
};

export type AssessmentSubmissionAnswerRecord = {
  questionId: number;
  prompt: string;
  answer: string;
};

export type AssessmentSubmissionRecord = {
  progressId: number;
  studentId: number;
  studentName: string;
  completed: boolean;
  mastery: number;
  submittedAt: string | null;
  answers: AssessmentSubmissionAnswerRecord[];
};

export type AttendanceRecord = {
  id: number;
  classId: number;
  className: string;
  studentId: number;
  studentName: string;
  attendanceDate: string;
  status: "Present" | "Absent" | "Late";
};

export type MessageRecord = {
  id: number;
  recipientName: string;
  subject: string;
  body: string;
  createdAt: string;
};

export type InterventionRecord = {
  id: number;
  studentId: number;
  studentName: string;
  classId: number;
  className: string;
  title: string;
  detail: string;
  status: "Open" | "Closed";
  createdAt: string;
};

export type ExportRecord = {
  id: number;
  title: string;
  section: string;
  createdAt: string;
};

export type AnalyticsSummary = {
  totalClasses: number;
  totalStudents: number;
  totalAssessments: number;
  publishedAssessments: number;
  attendanceRate: number;
  completionRate: number;
};

export type TeacherWorkspaceData = {
  viewer: SessionUser;
  activeTeacher: TeacherProfile | null;
  school: SchoolRecord | null;
  classrooms: ClassroomRecord[];
  students: StudentRecord[];
  assessments: AssessmentRecord[];
  attendance: AttendanceRecord[];
  messages: MessageRecord[];
  interventions: InterventionRecord[];
  exports: ExportRecord[];
  analytics: AnalyticsSummary;
};

export type TeacherConnectionInput = {
  name: string;
  email: string;
};

export type SchoolInput = {
  name: string;
  districtName: string;
  address: string;
};

export type ClassInput = {
  name: string;
  subject: string;
  gradeLevel: string;
};

export type StudentEnrollmentInput = {
  classId: number;
  studentName: string;
  gradeLevel: string;
  email?: string;
};

export type AssessmentInput = {
  classId: number;
  title: string;
  dueAt: string;
  questionCount: number;
  estimatedMinutes: number;
  status: "Draft" | "Published";
  questions: string[];
};

export type AttendanceInput = {
  classId: number;
  studentId: number;
  attendanceDate: string;
  status: "Present" | "Absent" | "Late";
};

export type MessageInput = {
  studentId: number;
  subject: string;
  body: string;
};

export type InterventionInput = {
  studentId: number;
  classId: number;
  title: string;
  detail: string;
  status: "Open" | "Closed";
};

export type ExportInput = {
  title: string;
  section: string;
};

export type StudentDirectoryEntry = {
  id: number;
  name: string;
  gradeLevel: string;
};

export type StudentAssignment = {
  progressId: number;
  assessmentId: number;
  title: string;
  subject: string;
  className: string;
  dueLabel: string;
  estimatedMinutes: number;
  completed: boolean;
  mastery: number;
  submittedAt?: string | null;
  questions: StudentAssignmentQuestion[];
};

export type StudentAssignmentQuestion = {
  id: number;
  prompt: string;
  position: number;
  answer: string;
};

export type StudentGoal = {
  subject: string;
  current: number;
  target: number;
  pendingAssignments: number;
};

export type StudentCoachTip = {
  id: string;
  title: string;
  detail: string;
};

export type StudentReportSummary = {
  totalAssignments: number;
  completedAssignments: number;
  averageMastery: number;
};

export type StudentWorkspaceData = {
  viewer: SessionUser;
  students: StudentDirectoryEntry[];
  activeStudent: StudentDirectoryEntry | null;
  assignments: StudentAssignment[];
  goals: StudentGoal[];
  coachTips: StudentCoachTip[];
  attendance: AttendanceRecord[];
  messages: MessageRecord[];
  reports: StudentReportSummary;
};

export type TeacherSignupInput = {
  organizationName: string;
  fullName: string;
  email: string;
  password: string;
};

export type StudentSignupInput = {
  organizationSlug: string;
  fullName: string;
  email: string;
  password: string;
  gradeLevel: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type StudentAnswerInput = {
  progressId: number;
  answers: {
    questionId: number;
    answer: string;
  }[];
};
