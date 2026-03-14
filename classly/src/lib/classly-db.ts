export {
  authenticateUser,
  deleteSession,
  getSessionUser,
  registerStudentAccount,
  registerTeacherAccount,
} from "@/lib/classly-auth-db";

export {
  boostStudentGoal,
  connectTeacher,
  createAssessment,
  createClassroom,
  createExport,
  createIntervention,
  createMessage,
  enrollStudent,
  getStudentWorkspaceData,
  getTeacherWorkspaceData,
  saveAttendance,
  submitStudentAnswers,
  upsertSchool,
  toggleStudentAssignment,
} from "@/lib/classly-domain-db";
