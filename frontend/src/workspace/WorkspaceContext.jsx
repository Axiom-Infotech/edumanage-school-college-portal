import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { api, allRecords, message } from "../services/api";
import metadata from "../utils/resources.json";
import { useAuth } from "../context/AuthContext";
import { WorkspaceContext as Context } from "./workspaceContext";
export function WorkspaceProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState({}),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [syncing, setSyncing] = useState(false),
    [childId, setChildId] = useState(""),
    [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  useEffect(() => {
    let live = true;
    if (revision === 0) setLoading(true);
    setError("");
    setSyncing(true);
    Promise.all(
      [
        ...Object.keys(metadata),
        ...(user.role === "ADMIN" ? ["users"] : []),
      ].map(async (name) => [name, await allRecords(name)]),
    )
      .then((entries) => {
        if (live) {
          setData(Object.fromEntries(entries));
          setLoading(false);
          setSyncing(false);
        }
      })
      .catch((e) => {
        if (live) {
          setError(message(e));
          setLoading(false);
          setSyncing(false);
        }
      });
    return () => {
      live = false;
    };
  }, [user.id, revision]);
  useEffect(() => {
    if (
      user.role === "PARENT" &&
      data.students?.length &&
      !data.students.some((s) => String(s.id) === String(childId))
    )
      setChildId(String(data.students[0].id));
  }, [data.students, user.role, childId]);
  const ownStudent =
    user.role === "STUDENT"
      ? data.students?.find((s) => s.user_id === user.id)
      : user.role === "PARENT"
        ? data.students?.find((s) => String(s.id) === String(childId))
        : null;
  const lookup = useCallback(
    (table, id) => (data[table] || []).find((r) => String(r.id) === String(id)),
    [data],
  );
  const nameOf = useCallback(
    (table, id) => {
      const row = lookup(table, id);
      if (!row) return "Unavailable";
      if (table === "assignment_submissions")
        return `${lookup("students", row.student_id)?.name || "Student"} · ${lookup("assignments", row.assignment_id)?.title || "Assignment"}`;
      if (table === "examinations")
        return `${row.name} · ${lookup("subjects", row.subject_id)?.name || "Subject"} · ${row.exam_date}`;
      if (table === "subjects")
        return `${row.name} · ${lookup("classes", row.class_id)?.name || ""}`;
      if (table === "fee_structures")
        return `${row.name} · ${lookup("classes", row.class_id)?.name || ""}`;
      return (
        row.name ||
        row.title ||
        row.admission_no ||
        row.reference ||
        `Record ${row.id}`
      );
    },
    [lookup],
  );
  const studentClass = useCallback(
    (id) =>
      lookup(
        "classes",
        (data.enrolments || []).find((e) => e.student_id === id)?.class_id,
      ),
    [data, lookup],
  );
  const visible = useCallback(
    (table) => {
      const rows =
        table === "notifications"
          ? (data[table] || []).filter((n) => n.user_id === user.id)
          : data[table] || [];
      if (!ownStudent) return rows;
      const cid = studentClass(ownStudent.id)?.id;
      if (table === "students")
        return rows.filter((s) => s.id === ownStudent.id);
      if (
        [
          "attendance",
          "assignment_submissions",
          "examination_results",
          "fee_payments",
          "enrolments",
        ].includes(table)
      )
        return rows.filter((r) => r.student_id === ownStudent.id);
      if (
        [
          "assignments",
          "subjects",
          "examinations",
          "fee_structures",
          "sections",
        ].includes(table)
      )
        return rows.filter((r) => r.class_id === cid);
      if (table === "classes") return rows.filter((r) => r.id === cid);
      return rows;
    },
    [data, ownStudent, studentClass],
  );
  return (
    <Context.Provider
      value={{
        data,
        loading,
        syncing,
        error,
        refresh,
        lookup,
        nameOf,
        visible,
        studentClass,
        ownStudent,
        childId,
        setChildId,
        user,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useWorkspace = () => useContext(Context);
