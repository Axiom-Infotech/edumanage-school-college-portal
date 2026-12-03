import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  ClipboardCheck,
  Users,
  CheckCircle2,
  Clock,
  Download,
  CalendarDays,
} from "lucide-react";
import toast from "react-hot-toast";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Stat, Panel, Badge, Empty, Button, Tabs } from "./UI";
import {
  today,
  prettyDate,
  attendanceRate,
  csvExport,
  initials,
} from "./model";
import { api, message } from "../services/api";
export default function Attendance() {
  const w = useWorkspace();
  const { user, visible, data, lookup } = w;
  const staff = ["ADMIN", "TEACHER"].includes(user.role);
  const [tab, setTab] = useState(staff ? "register" : "history"),
    [classId, setClass] = useState(""),
    [date, setDate] = useState(today()),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [changes, setChanges] = useState({}),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const ids = (data.enrolments || [])
    .filter((e) => String(e.class_id) === classId)
    .map((e) => e.student_id);
  const students = (data.students || []).filter((s) => ids.includes(s.id));
  const history = visible("attendance")
    .filter(
      (a) =>
        (!classId || String(a.class_id) === classId) &&
        (!from || a.attendance_date >= from) &&
        (!to || a.attendance_date <= to),
    )
    .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date));
  const [page, setPage] = useState(0);
  const existing = visible("attendance").filter(
    (a) => String(a.class_id) === classId && a.attendance_date === date,
  );
  const state = (id) =>
    changes[id] ||
    existing.find((x) => x.student_id === id)?.status ||
    "PRESENT";
  const present = students.filter((s) =>
    ["PRESENT", "LATE"].includes(state(s.id)),
  ).length;
  const rate = attendanceRate(history);
  async function save() {
    setBusy(true);
    setError("");
    try {
      for (let i = 0; i < students.length; i += 100) {
        await api.post(
          "/attendance/bulk",
          students
            .slice(i, i + 100)
            .map((s) => ({
              id: existing.find((a) => a.student_id === s.id)?.id,
              student_id: s.id,
              class_id: Number(classId),
              attendance_date: date,
              status: state(s.id),
            })),
        );
      }
      toast.success("Class attendance saved");
      setChanges({});
      w.refresh();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        kicker="EVERY SCHOOL DAY COUNTS"
        title={staff ? "Attendance workspace" : "My attendance"}
        description={
          staff
            ? "Choose your class, check each student, and save the register."
            : "A clear record of marked school days for your selected learner."
        }
        action={
          <Button
            onClick={() =>
              csvExport(
                "EduManage-attendance",
                ["Student", "Class", "Date", "Status"],
                history.map((a) => [
                  lookup("students", a.student_id)?.name,
                  lookup("classes", a.class_id)?.name,
                  a.attendance_date,
                  a.status,
                ]),
              )
            }
          >
            <Download size={17} />
            Export attendance
          </Button>
        }
      />
      {staff && (
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            ["register", "Mark class attendance"],
            ["history", "Attendance history"],
          ]}
        />
      )}
      <div className="metrics-row three">
        <Stat
          icon={ClipboardCheck}
          label="Attendance rate"
          value={rate === null ? "—" : rate + "%"}
          note="Present + late / all marked days"
          tone="green"
        />
        <Stat
          icon={CheckCircle2}
          label="Present records"
          value={
            history.filter((a) => ["PRESENT", "LATE"].includes(a.status)).length
          }
          note="Based on your current filters"
          tone="purple"
        />
        <Stat
          icon={CalendarDays}
          label="Marked records"
          value={history.length}
          note="Unmarked days are not assumed present"
          tone="blue"
        />
      </div>
      <div className="filter-bar">
        {staff && (
          <select
            aria-label="Choose class"
            value={classId}
            onChange={(e) => {
              setClass(e.target.value);
              setChanges({});
              setPage(0);
            }}
          >
            <option value="">
              {tab === "register" ? "Choose a class" : "All classes"}
            </option>
            {visible("classes").map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        {tab === "register" ? (
          <label>
            Date
            <input
              aria-label="Attendance date"
              type="date"
              value={date}
              max={today()}
              required
              onChange={(e) => {
                setDate(e.target.value);
                setChanges({});
              }}
            />
          </label>
        ) : (
          <>
            <label>
              From
              <input
                type="date"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(0);
                }}
              />
            </label>
            <label>
              To
              <input
                type="date"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(0);
                }}
              />
            </label>
          </>
        )}
      </div>
      {error && <div className="form-error">{error}</div>}
      {tab === "register" && staff ? (
        <Panel
          title={
            classId
              ? lookup("classes", classId)?.name + " · " + prettyDate(date)
              : "Open your class register"
          }
          subtitle={
            classId
              ? `${students.length} students · ${present} present or late · ${students.length - present} absent or excused`
              : "Select a class above to get started."
          }
          action={
            classId && (
              <Button
                onClick={() =>
                  setChanges(
                    Object.fromEntries(students.map((s) => [s.id, "PRESENT"])),
                  )
                }
              >
                Mark everyone present
              </Button>
            )
          }
        >
          {!classId ? (
            <Empty
              title="A fresh start for the school day"
              text="Choose a class to see your students and mark their attendance."
            />
          ) : !students.length ? (
            <Empty
              title="No students enrolled"
              text="Enrol students into this class before marking attendance."
            />
          ) : (
            <>
              <div className="register-list">
                {students.map((s, i) => (
                  <div className="register-student" key={s.id}>
                    <span className="roll-number">{i + 1}</span>
                    <span className="person-avatar">{initials(s.name)}</span>
                    <div className="register-name">
                      <strong>{s.name}</strong>
                      <small>{s.admission_no}</small>
                    </div>
                    <div
                      className="status-controls"
                      role="group"
                      aria-label={"Attendance for " + s.name}
                    >
                      {["PRESENT", "ABSENT", "LATE", "EXCUSED"].map(
                        (status) => (
                          <button
                            key={status}
                            aria-pressed={state(s.id) === status}
                            className={
                              state(s.id) === status
                                ? "selected " + status.toLowerCase()
                                : ""
                            }
                            onClick={() =>
                              setChanges((c) => ({ ...c, [s.id]: status }))
                            }
                          >
                            {status[0] + status.slice(1).toLowerCase()}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="register-footer">
                <p>
                  Review every row. Students without an existing mark default to
                  present.
                </p>
                <Button
                  variant="primary"
                  disabled={busy || !date}
                  onClick={save}
                >
                  {busy ? "Saving register…" : "Save class attendance"}
                </Button>
              </div>
            </>
          )}
        </Panel>
      ) : (
        <Panel
          title="Attendance history"
          subtitle="Your institution’s recorded attendance, newest first."
        >
          {history.length ? (
            <>
              <div className="data-table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      {staff && <th>Student</th>}
                      <th>Class</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(page * 20, page * 20 + 20).map((a) => (
                      <tr key={a.id}>
                        <td className="strong-text">
                          {prettyDate(a.attendance_date)}
                        </td>
                        {staff && (
                          <td>{lookup("students", a.student_id)?.name}</td>
                        )}
                        <td>{lookup("classes", a.class_id)?.name}</td>
                        <td>
                          <Badge
                            tone={
                              a.status === "ABSENT"
                                ? "red"
                                : a.status === "LATE"
                                  ? "orange"
                                  : a.status === "EXCUSED"
                                    ? "blue"
                                    : "green"
                            }
                          >
                            {a.status
                              .toLowerCase()
                              .replace(/^./, (x) => x.toUpperCase())}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="list-footer">
                <span>
                  {history.length} records · Page {page + 1}
                </span>
                <div className="actions">
                  <Button
                    disabled={page === 0}
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    disabled={(page + 1) * 20 >= history.length}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Empty
              title="No marked days in this period"
              text="Try a different date range, or check again after your class register is saved."
            />
          )}
        </Panel>
      )}
    </>
  );
}
