import { classroomLink } from "./classroom";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Plus,
  BookOpen,
  Clock,
  CheckCircle2,
  MessageSquare,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Panel, Badge, Empty, Button, Modal, Tabs } from "./UI";
import ResourceDialog from "./ResourceDialog";
import { prettyDate, today } from "./model";
import { api, message } from "../services/api";
export default function Assignments() {
  const w = useWorkspace();
  const { visible, lookup, user, ownStudent, refresh } = w;
  const path = useLocation().pathname;
  const [tab, setTab] = useState(
      path.endsWith("assignment_submissions") ? "submissions" : "assignments",
    ),
    [search, setSearch] = useState(""),
    [classId, setClass] = useState(""),
    [edit, setEdit] = useState(null),
    [selected, setSelected] = useState(null),
    [answer, setAnswer] = useState(""),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const canCreate = ["ADMIN", "TEACHER"].includes(user.role);
  const subs = visible("assignment_submissions");
  const assignments = visible("assignments").filter(
    (a) =>
      (!classId || String(a.class_id) === classId) &&
      (a.title + " " + lookup("subjects", a.subject_id)?.name)
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  function open(a) {
    const existing = subs.find((s) => s.assignment_id === a.id);
    setSelected({ assignment: a, submission: existing });
    setAnswer(existing?.content || "");
    setError("");
  }
  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const old = selected.submission;
    try {
      await api[old ? "put" : "post"](
        "/records/assignment_submissions" + (old ? "/" + old.id : ""),
        {
          ...old,
          assignment_id: selected.assignment.id,
          student_id: ownStudent.id,
          content: answer,
        },
      );
      toast.success("Your work has been submitted");
      setSelected(null);
      refresh();
    } catch (e) {
      setError(message(e));
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageTitle
        kicker={
          canCreate
            ? "INSPIRE THEIR NEXT IDEA"
            : "A LITTLE PRACTICE, A LOT OF POSSIBILITY"
        }
        title={canCreate ? "Assignments & reviews" : "My assignments"}
        description={
          canCreate
            ? "Set meaningful tasks, read student responses, and give feedback that helps."
            : user.role === "PARENT"
              ? "Follow assigned work, submissions and teacher feedback for your selected child."
              : "See what’s due, submit your work, and learn from your teacher’s feedback."
        }
        action={
          canCreate && (
            <Button
              variant="primary"
              onClick={() => setEdit({ module: "assignments" })}
            >
              <Plus size={18} />
              Create assignment
            </Button>
          )
        }
      />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={
          canCreate
            ? [
                ["assignments", "All assignments"],
                ["submissions", "Student submissions"],
              ]
            : [
                ["assignments", "Assigned work"],
                ["submissions", "Submissions & feedback"],
              ]
        }
      />
      <div className="filter-bar">
        <div className="search-input">
          <Search size={18} />
          <input
            aria-label="Search assignments"
            placeholder="Search assignments or subjects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Assignment class"
          value={classId}
          onChange={(e) => setClass(e.target.value)}
        >
          <option value="">All classes</option>
          {visible("classes").map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      {tab === "assignments" ? (
        <div className="assignment-grid">
          {assignments.map((a, i) => {
            const classroom = classroomLink(a.classroom_url);
            const submission = subs.find((s) => s.assignment_id === a.id);
            const status = classroom ? "Google Classroom" : submission
              ? submission.marks !== null
                ? "Reviewed"
                : "Submitted"
              : a.due_date < today()
                ? "Deadline passed"
                : "To do";
            const allSub = subs.filter((s) => s.assignment_id === a.id);
            return (
              <article className="assignment-card surface" key={a.id}>
                <div className="assignment-top">
                  <span className={"action-icon tone-" + (i % 3)}>
                    <BookOpen size={24} />
                  </span>
                  <Badge
                    tone={
                      status === "Reviewed"
                        ? "green"
                        : status === "Submitted"
                          ? "blue"
                          : status === "Deadline passed"
                            ? "orange"
                            : "purple"
                    }
                  >
                    {canCreate ? lookup("classes", a.class_id)?.name : status}
                  </Badge>
                </div>
                <small className="subject-label">
                  {lookup("subjects", a.subject_id)?.name}
                </small>
                <h2>{a.title}</h2>
                <p className="assignment-description">{a.description}</p>
                <div className="assignment-info">
                  <span>
                    <Clock size={16} />
                    Due {prettyDate(a.due_date)}
                  </span>
                  <span>{a.max_marks} marks</span>
                </div>
                {canCreate && !classroom && (
                  <div className="submission-progress">
                    <span>
                      {allSub.length} submissions ·{" "}
                      {allSub.filter((s) => s.marks === null).length} to review
                    </span>
                    <div>
                      <i
                        style={{
                          width:
                            (allSub.length
                              ? (allSub.filter((s) => s.marks !== null).length /
                                  allSub.length) *
                                100
                              : 0) + "%",
                        }}
                      />
                    </div>
                  </div>
                )}
                <footer>
                  {classroom && <a className="button primary" href={classroom} target="_blank" rel="noopener noreferrer">Open in Google Classroom</a>}
                  <Button
                    variant={canCreate || classroom ? "" : "primary"}
                    onClick={() => open(a)}
                  >
                    {canCreate || classroom
                      ? "View instructions"
                      : submission
                        ? "View my work"
                        : user.role === "STUDENT" && a.due_date >= today()
                          ? "Start assignment"
                          : "View details"}
                  </Button>
                  {canCreate && (
                    <Button
                      onClick={() => setEdit({ module: "assignments", row: a })}
                    >
                      Edit
                    </Button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <Panel>
          {subs.filter((s) => assignments.some((a) => a.id === s.assignment_id))
            .length ? (
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>{canCreate ? "Student" : "Assignment"}</th>
                    <th>{canCreate ? "Assignment" : "Subject"}</th>
                    <th>Status</th>
                    <th>Marks</th>
                    <th>Feedback</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {subs
                    .filter((s) =>
                      assignments.some((a) => a.id === s.assignment_id),
                    )
                    .map((s) => {
                      const a = lookup("assignments", s.assignment_id);
                      return (
                        <tr key={s.id}>
                          <td className="strong-text">
                            {canCreate
                              ? lookup("students", s.student_id)?.name
                              : a?.title}
                          </td>
                          <td>
                            {canCreate
                              ? a?.title
                              : lookup("subjects", a?.subject_id)?.name}
                          </td>
                          <td>
                            <Badge tone={s.marks === null ? "orange" : "green"}>
                              {s.marks === null
                                ? "Awaiting review"
                                : "Reviewed"}
                            </Badge>
                          </td>
                          <td>
                            {s.marks === null
                              ? "—"
                              : `${s.marks} / ${a?.max_marks}`}
                          </td>
                          <td className="wrap-cell">
                            {s.feedback ||
                              "Your teacher’s feedback will appear here."}
                          </td>
                          <td>
                            <Button
                              onClick={() =>
                                canCreate
                                  ? setEdit({
                                      module: "assignment_submissions",
                                      row: s,
                                    })
                                  : open(a)
                              }
                            >
                              {canCreate ? "Review work" : "Read response"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty
              title="No submissions yet"
              text={
                canCreate
                  ? "Student responses will appear here after they submit their work."
                  : "Open an assignment to start your first submission."
              }
            />
          )}
        </Panel>
      )}
      {tab === "assignments" && !assignments.length && (
        <Empty
          title="You’re all caught up"
          text="New assignments will appear here when your teacher publishes them."
        />
      )}
      {edit && <ResourceDialog {...edit} onClose={() => setEdit(null)} />}
      {selected && (
        <Modal
          title={selected.assignment.title}
          description={
            lookup("subjects", selected.assignment.subject_id)?.name +
            " · Due " +
            prettyDate(selected.assignment.due_date)
          }
          onClose={() => setSelected(null)}
          wide
        >
          <div className="assignment-instructions">
            <h3>What you need to do</h3>
            <p>{selected.assignment.description}</p>
            <small>
              Maximum marks: {selected.assignment.max_marks} · Teacher:{" "}
              {lookup("teachers", selected.assignment.teacher_id)?.name}
            </small>
          </div>
          {classroomLink(selected.assignment.classroom_url) ? (
            <div className="padded">
              <p>Complete and submit this assignment in Google Classroom. Join the teacher’s class with your Google account first.</p>
              <p className="helper">Submissions, marks and feedback stay in Google Classroom and do not automatically sync to EduManage. Parents need access provided by the teacher.</p>
              <a className="button primary" href={classroomLink(selected.assignment.classroom_url)} target="_blank" rel="noopener noreferrer">Open in Google Classroom</a>
            </div>
          ) : user.role === "STUDENT" ? (
            <form onSubmit={submit}>
              {error && (
                <div className="form-error" role="alert">
                  {error}
                </div>
              )}
              <label>
                Your answer
                <textarea
                  aria-label="Your answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  required
                  maxLength={10000}
                  rows={7}
                  readOnly={
                    selected.submission?.marks != null ||
                    selected.assignment.due_date < today()
                  }
                />
              </label>
              <p className="helper">
                Write your answer here. Text submissions are supported.
              </p>
              {selected.submission?.marks != null && (
                <div className="feedback-box">
                  <strong>
                    {selected.submission.marks} /{" "}
                    {selected.assignment.max_marks} marks
                  </strong>
                  <p>
                    {selected.submission.feedback ||
                      "Reviewed by your teacher."}
                  </p>
                </div>
              )}
              <footer>
                <Button type="button" onClick={() => setSelected(null)}>
                  Close
                </Button>
                {selected.submission?.marks == null &&
                  selected.assignment.due_date >= today() && (
                    <Button variant="primary" disabled={saving}>
                      {saving
                        ? "Submitting…"
                        : selected.submission
                          ? "Update my submission"
                          : "Submit my work"}
                    </Button>
                  )}
              </footer>
            </form>
          ) : (
            <>
              {selected.submission && (
                <div className="feedback-box">
                  <h3>Student’s response</h3>
                  <p>{selected.submission.content}</p>
                  <strong>
                    {selected.submission.marks === null
                      ? "Awaiting evaluation"
                      : selected.submission.marks +
                        " / " +
                        selected.assignment.max_marks +
                        " marks"}
                  </strong>
                  <p>{selected.submission.feedback}</p>
                </div>
              )}
              <footer>
                <Button onClick={() => setSelected(null)}>Close</Button>
                {canCreate && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setSelected(null);
                      setTab("submissions");
                    }}
                  >
                    View submissions
                  </Button>
                )}
              </footer>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
