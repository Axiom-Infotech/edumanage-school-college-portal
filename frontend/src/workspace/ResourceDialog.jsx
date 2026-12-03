import { useState } from "react";
import toast from "react-hot-toast";
import { api, message } from "../services/api";
import { classroomLink } from "./classroom";
import metadata from "../utils/resources.json";
import { fieldName, friendly, prettyDate, resourceAction } from "./model";
import { useWorkspace } from "./WorkspaceContext";
import { Modal, Button } from "./UI";
const accountFields = [
  ["name", "text", true],
  ["email", "email", true],
  ["role", "enum:ADMIN,TEACHER,STUDENT,PARENT", true],
  ["enabled", "boolean", true],
  ["password", "password", false],
];
export default function ResourceDialog({
  module,
  row = {},
  defaults = {},
  onClose,
  onSaved,
  readOnly = false,
}) {
  const { data, nameOf, user, refresh, lookup, ownStudent } = useWorkspace();
  const teacher = data.teachers?.find((t) => t.user_id === user.id);
  const [values, setValues] = useState({
    enabled: true,
    status: module === "attendance" ? "PRESENT" : "UNREAD",
    audience: "ALL",
    method: "BANK_TRANSFER",
    teacher_id: teacher?.id,
    student_id: ownStudent?.id,
    ...defaults,
    ...row,
  });
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const fields = module === "users" ? accountFields : metadata[module] || [];
  const isEvaluation =
    user.role === "TEACHER" && module === "assignment_submissions";
  function set(k, v) {
    setValues((old) => {
      const next = { ...old, [k]: v };
      if (k === "class_id") {
        ["subject_id", "section_id"].forEach((f) => delete next[f]);
        const cls = lookup("classes", v);
        if (cls) next.academic_year_id = cls.academic_year_id;
      }
      if (k === "student_id" && module === "fee_payments") {
        const cid = (data.enrolments || []).find(
          (e) => String(e.student_id) === String(v),
        )?.class_id;
        if (lookup("fee_structures", next.fee_structure_id)?.class_id !== cid)
          delete next.fee_structure_id;
      }
      if (k === "subject_id" && module === "assignments") {
        const subject = lookup("subjects", v);
        if (subject) {
          next.teacher_id = subject.teacher_id;
          next.class_id = subject.class_id;
        }
      }
      return next;
    });
  }
  function choices(kind, name) {
    let rows = data[kind] || [];
    if (
      kind === "users" &&
      ["students", "teachers", "parents"].includes(module)
    ) {
      const role = {
        students: "STUDENT",
        teachers: "TEACHER",
        parents: "PARENT",
      }[module];
      rows = rows.filter(
        (u) =>
          u.role === role &&
          !data[module]?.some((p) => p.user_id === u.id && p.id !== row.id),
      );
    }
    if (["subjects", "sections"].includes(kind) && values.class_id)
      rows = rows.filter((x) => String(x.class_id) === String(values.class_id));
    if (kind === "subjects" && teacher && user.role === "TEACHER")
      rows = rows.filter((s) => s.teacher_id === teacher.id);
    if (kind === "examinations" && teacher && user.role === "TEACHER")
      rows = rows.filter(
        (e) => lookup("subjects", e.subject_id)?.teacher_id === teacher.id,
      );
    if (
      kind === "students" &&
      (values.class_id || values.assignment_id || values.examination_id)
    ) {
      const ids = (data.enrolments || [])
        .filter(
          (e) =>
            String(e.class_id) ===
            String(
              values.class_id ||
                lookup("assignments", values.assignment_id)?.class_id ||
                lookup("examinations", values.examination_id)?.class_id,
            ),
        )
        .map((e) => e.student_id);
      rows = rows.filter((s) => ids.includes(s.id));
    }
    if (kind === "fee_structures" && values.student_id) {
      const c = (data.enrolments || []).find(
        (e) => String(e.student_id) === String(values.student_id),
      )?.class_id;
      rows = rows.filter((f) => f.class_id === c);
    }
    return rows;
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const nativeValues = Object.fromEntries(new FormData(e.currentTarget));
    const payload = Object.fromEntries(
      fields.map(([n]) => [n, nativeValues[n] ?? values[n] ?? null]),
    );
    if (module === "users")
      payload.enabled = values.enabled === true || values.enabled === "true";
    try {
      if (module === "assignments" && payload.classroom_url && !classroomLink(payload.classroom_url)) throw new Error("Use a valid HTTPS Google Classroom assignment link");
      await api[row.id ? "put" : "post"](
        (module === "users" ? "/users" : `/records/${module}`) +
          (row.id ? "/" + row.id : ""),
        payload,
      );
      toast.success(row.id ? "Changes saved" : "Saved successfully");
      refresh();
      onSaved?.();
      onClose();
    } catch (e) {
      setError(e.response ? message(e) : e.message || message(e));
    } finally {
      setBusy(false);
    }
  }
  const visibleFields = fields.filter(
    ([n]) =>
      !(n === "password" && readOnly) &&
      !(
        user.role === "STUDENT" &&
        module === "assignment_submissions" &&
        ["marks", "feedback"].includes(n)
      ),
  );
  return (
    <Modal
      title={
        readOnly
          ? friendly[module]
          : isEvaluation
            ? "Review student work"
            : resourceAction(module, !!row.id)
      }
      description={
        isEvaluation
          ? "Read the response, then add marks and helpful feedback."
          : readOnly
            ? "Details from your institution."
            : "Choose names from the lists. Required fields are marked with an asterisk."
      }
      onClose={onClose}
      wide
    >
      <form onSubmit={submit}>
        {error && (
          <div role="alert" className="form-error">
            {error}
          </div>
        )}
        <div className="fields">
          {visibleFields.map(([n, kind, required]) => {
            const ref = metadata[kind] || kind === "users";
            const locked =
              readOnly ||
              (isEvaluation && !["marks", "feedback"].includes(n)) ||
              (user.role === "TEACHER" && n === "teacher_id") ||
              (user.role === "STUDENT" && n === "student_id");
            const value = values[n] ?? "";
            if (locked)
              return (
                <div
                  className={
                    "read-field " + (kind === "textarea" ? "full" : "")
                  }
                  key={n}
                >
                  <span>{fieldName(n)}</span>
                  <div>
                    {ref
                      ? nameOf(kind, value)
                      : kind === "date"
                        ? prettyDate(value)
                        : String(value) || "—"}
                  </div>
                </div>
              );
            return (
              <label className={kind === "textarea" ? "full" : ""} key={n}>
                {fieldName(n)}
                {required ? " *" : ""}
                {ref ? (
                  <select
                    name={n}
                    value={value}
                    required={required}
                    onChange={(e) => set(n, e.target.value)}
                  >
                    <option value="">
                      Choose {fieldName(n).toLowerCase()}
                    </option>
                    {choices(kind, n).map((x) => (
                      <option key={x.id} value={x.id}>
                        {nameOf(kind, x.id)}
                        {kind === "users" ? " · " + x.email : ""}
                      </option>
                    ))}
                  </select>
                ) : kind.startsWith("enum:") ? (
                  <select
                    name={n}
                    value={value}
                    required={required}
                    onChange={(e) => set(n, e.target.value)}
                  >
                    <option value="">Choose an option</option>
                    {kind
                      .slice(5)
                      .split(",")
                      .map((x) => (
                        <option key={x} value={x}>
                          {x
                            .replaceAll("_", " ")
                            .toLowerCase()
                            .replace(/^./, (c) => c.toUpperCase())}
                        </option>
                      ))}
                  </select>
                ) : kind === "boolean" ? (
                  <select
                    name={n}
                    value={String(value)}
                    onChange={(e) => set(n, e.target.value === "true")}
                  >
                    <option value="true">Active</option>
                    <option value="false">Pending approval / disabled</option>
                  </select>
                ) : kind === "textarea" ? (
                  <textarea
                    name={n}
                    value={value}
                    required={required}
                    rows={4}
                    maxLength={10000}
                    onChange={(e) => set(n, e.target.value)}
                  />
                ) : (
                  <input
                    name={n}
                    value={value}
                    type={
                      ["email", "password", "date", "url"].includes(kind)
                        ? kind
                        : ["money", "number"].includes(kind)
                          ? "number"
                          : "text"
                    }
                    required={required || (n === "password" && !row.id)}
                    min={["money", "number"].includes(kind) ? 0 : undefined}
                    minLength={n === "password" ? 10 : undefined}
                    maxLength={n === "password" ? 72 : 10000}
                    step={
                      ["money", "number"].includes(kind) ? "0.01" : undefined
                    }
                    onChange={(e) => set(n, e.target.value)}
                  />
                )}
                {n === "classroom_url" && <small>Optional: paste the HTTPS assignment link from classroom.google.com. Students submit and receive marks there; automatic syncing is not connected.</small>}
                {n === "password" && row.id && (
                  <small>Leave blank to keep the current password.</small>
                )}
              </label>
            );
          })}
        </div>
        {["students", "parents", "teachers"].includes(module) && !readOnly && (
          <p className="helper">
            Choose the login account connected to this profile. To add a new
            person and their login together, use the guided Add student, teacher
            or parent form.
          </p>
        )}
        <footer>
          <Button type="button" onClick={onClose}>
            {readOnly ? "Close" : "Cancel"}
          </Button>
          {!readOnly && (
            <Button variant="primary" disabled={busy}>
              {busy
                ? "Saving…"
                : isEvaluation
                  ? "Save feedback"
                  : row.id
                    ? "Save changes"
                    : resourceAction(module)}
            </Button>
          )}
        </footer>
      </form>
    </Modal>
  );
}
