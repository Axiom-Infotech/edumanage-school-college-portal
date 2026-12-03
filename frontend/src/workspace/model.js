export const friendly = {
  institutions: "Institution",
  academic_years: "Academic years",
  classes: "Classes",
  sections: "Sections",
  subjects: "Subjects",
  students: "Students",
  teachers: "Teachers",
  parents: "Parents",
  student_parents: "Family connections",
  enrolments: "Enrolments",
  attendance: "Attendance",
  assignments: "Assignments",
  assignment_submissions: "Submitted work",
  examinations: "Examinations",
  examination_results: "Results",
  fee_structures: "Fee structures",
  fee_payments: "Payment history",
  announcements: "Announcements",
  notifications: "Notifications",
  users: "User accounts",
};
export const fieldName = (n) =>
  ({
    user_id: "Account",
    student_id: "Student",
    teacher_id: "Teacher",
    parent_id: "Parent",
    class_id: "Class",
    section_id: "Section",
    subject_id: "Subject",
    academic_year_id: "Academic year",
    assignment_id: "Assignment",
    examination_id: "Examination",
    fee_structure_id: "Fee",
    max_marks: "Maximum marks",
    date_of_birth: "Date of birth",
  })[n] || n.replaceAll("_", " ").replace(/^./, (x) => x.toUpperCase());
export const roleName = {
  ADMIN: "Administrator",
  TEACHER: "Teacher",
  STUDENT: "Student",
  PARENT: "Parent",
};
export const today = () => new Date().toLocaleDateString("en-CA");
export const prettyDate = (v) =>
  v
    ? new Date(String(v).slice(0, 10) + "T12:00:00").toLocaleDateString(
        "en-IN",
        { day: "numeric", month: "short", year: "numeric" },
      )
    : "Not set";
export const shortDate = (v) =>
  v
    ? new Date(v + "T12:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "—";
export const initials = (name) =>
  (name || "?")
    .split(" ")
    .slice(0, 2)
    .map((x) => x[0])
    .join("");
export const mean = (values) =>
  values.length
    ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
    : 0;
export const attendanceRate = (rows) =>
  rows.length
    ? Math.round(
        (rows.filter((x) => ["PRESENT", "LATE"].includes(x.status)).length /
          rows.length) *
          100,
      )
    : null;
export function csvExport(name, headers, rows) {
  const cell = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const blob = new Blob(
    [
      "\ufeff" +
        [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name + ".csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export const itemNames = {
  institutions: "institution",
  academic_years: "academic year",
  classes: "class",
  sections: "section",
  subjects: "subject",
  students: "student",
  teachers: "teacher",
  parents: "parent",
  student_parents: "family connection",
  enrolments: "enrolment",
  attendance: "attendance record",
  assignments: "assignment",
  assignment_submissions: "submission",
  examinations: "examination",
  examination_results: "result",
  fee_structures: "fee structure",
  fee_payments: "payment",
  announcements: "announcement",
  notifications: "notification",
  users: "user account",
};
export function resourceAction(module, editing = false) {
  const noun = itemNames[module] || "record";
  if (editing) return "Edit " + noun;
  return (
    {
      assignments: "Create assignment",
      examinations: "Schedule examination",
      examination_results: "Enter marks",
      fee_payments: "Record payment",
      announcements: "Post announcement",
      notifications: "Create notification",
    }[module] || "Add " + noun
  );
}
