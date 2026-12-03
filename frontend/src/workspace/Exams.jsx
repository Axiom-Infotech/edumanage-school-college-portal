import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Plus,
  CalendarDays,
  MapPin,
  Clock,
  GraduationCap,
  Download,
} from "lucide-react";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Panel, Badge, Empty, Button, Tabs, Stat } from "./UI";
import ResourceDialog from "./ResourceDialog";
import { prettyDate, today, mean, csvExport } from "./model";
export default function Exams() {
  const { visible, lookup, user, data } = useWorkspace();
  const [tab, setTab] = useState(
      useLocation().pathname.endsWith("examination_results")
        ? "results"
        : "schedule",
    ),
    [classId, setClass] = useState(""),
    [edit, setEdit] = useState(null),
    [period, setPeriod] = useState("upcoming");
  const staff = ["ADMIN", "TEACHER"].includes(user.role);
  const exams = visible("examinations")
    .filter((e) => !classId || String(e.class_id) === classId)
    .sort((a, b) => a.exam_date.localeCompare(b.exam_date));
  const schedule = exams.filter(
    (e) =>
      period === "all" ||
      (period === "upcoming" ? e.exam_date >= today() : e.exam_date < today()),
  );
  const results = visible("examination_results").filter((r) =>
    exams.some((e) => e.id === r.examination_id),
  );
  const average = mean(
    results.map(
      (r) =>
        (Number(r.marks) /
          Number(lookup("examinations", r.examination_id)?.max_marks || 100)) *
        100,
    ),
  );
  return (
    <>
      <PageTitle
        kicker="PREPARE WITH CONFIDENCE"
        title={staff ? "Examinations & results" : "My exams & results"}
        description={
          staff
            ? "Keep assessments organized and turn marks into meaningful progress."
            : "Know what’s coming up and celebrate how far you’ve come."
        }
        action={
          <>
            {user.role === "ADMIN" && (
              <Button
                variant="primary"
                onClick={() => setEdit({ module: "examinations" })}
              >
                <Plus size={18} />
                Schedule exam
              </Button>
            )}
            {staff && (
              <Button
                onClick={() => setEdit({ module: "examination_results" })}
              >
                <Plus size={18} />
                Enter marks
              </Button>
            )}
          </>
        }
      />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          ["schedule", "Exam schedule"],
          ["results", "Results & progress"],
        ]}
      />
      <div className="filter-bar">
        <select
          aria-label="Examination class"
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
        {tab === "schedule" ? (
          <select
            aria-label="Examination period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="upcoming">Upcoming exams</option>
            <option value="past">Past exams</option>
            <option value="all">All examinations</option>
          </select>
        ) : (
          <Button
            onClick={() =>
              csvExport(
                "EduManage-results",
                [
                  "Student",
                  "Examination",
                  "Subject",
                  "Marks",
                  "Maximum",
                  "Remarks",
                ],
                results.map((r) => {
                  const e = lookup("examinations", r.examination_id);
                  return [
                    lookup("students", r.student_id)?.name,
                    e?.name,
                    lookup("subjects", e?.subject_id)?.name,
                    r.marks,
                    e?.max_marks,
                    r.remarks,
                  ];
                }),
              )
            }
          >
            <Download size={17} />
            Export results
          </Button>
        )}
      </div>
      {tab === "schedule" ? (
        <Panel
          title={
            period === "upcoming"
              ? "Your next assessments"
              : "Examination schedule"
          }
          subtitle="Plan ahead. Bring your best."
        >
          {schedule.length ? (
            schedule.map((e) => (
              <article className="exam-row" key={e.id}>
                <div className="date-block">
                  <small>
                    {new Date(e.exam_date).toLocaleDateString("en-IN", {
                      month: "short",
                    })}
                  </small>
                  <b>{e.exam_date.slice(-2)}</b>
                </div>
                <div className="exam-copy">
                  <Badge tone="purple">
                    {lookup("classes", e.class_id)?.name}
                  </Badge>
                  <h2>
                    {lookup("subjects", e.subject_id)?.name}{" "}
                    <span>· {e.name}</span>
                  </h2>
                  <div className="exam-meta">
                    <span>
                      <CalendarDays size={16} />
                      {prettyDate(e.exam_date)}
                    </span>
                    <span>
                      <Clock size={16} />
                      {e.start_time}
                    </span>
                    <span>
                      <MapPin size={16} />
                      {e.room}
                    </span>
                    <span>{e.max_marks} marks</span>
                  </div>
                </div>
                {user.role === "ADMIN" && (
                  <Button
                    onClick={() => setEdit({ module: "examinations", row: e })}
                  >
                    Edit exam
                  </Button>
                )}
              </article>
            ))
          ) : (
            <Empty
              title="No examinations in this view"
              text="Switch to all examinations, or check back when your institution publishes a schedule."
            />
          )}
        </Panel>
      ) : (
        <>
          <div className="metrics-row three">
            <Stat
              icon={GraduationCap}
              label="Published results"
              value={results.length}
              note="Within the selected class"
            />
            <Stat
              icon={GraduationCap}
              label="Average performance"
              value={results.length ? average + "%" : "—"}
              note="Marks normalized to each exam maximum"
              tone="green"
            />
            <Stat
              icon={CalendarDays}
              label="Upcoming assessments"
              value={exams.filter((e) => e.exam_date >= today()).length}
              note="Your next opportunities to shine"
              tone="blue"
            />
          </div>
          <Panel
            title="Academic results"
            subtitle={
              staff
                ? "Student marks, feedback and progress."
                : "Your published marks and teacher remarks."
            }
          >
            {results.length ? (
              <div className="data-table">
                <table>
                  <thead>
                    <tr>
                      {staff && <th>Student</th>}
                      <th>Subject & examination</th>
                      <th>Marks</th>
                      <th>Progress</th>
                      <th>Teacher remarks</th>
                      {staff && <th>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => {
                      const e = lookup("examinations", r.examination_id),
                        score = Math.round(
                          (Number(r.marks) / Number(e?.max_marks || 100)) * 100,
                        );
                      return (
                        <tr key={r.id}>
                          {staff && (
                            <td className="strong-text">
                              {lookup("students", r.student_id)?.name}
                            </td>
                          )}
                          <td>
                            <strong>
                              {lookup("subjects", e?.subject_id)?.name}
                            </strong>
                            <small className="block-text">
                              {e?.name} · {prettyDate(e?.exam_date)}
                            </small>
                          </td>
                          <td>
                            <strong>{r.marks}</strong> / {e?.max_marks}
                          </td>
                          <td>
                            <div className="result-progress">
                              <i style={{ width: score + "%" }} />
                            </div>
                            <small>{score}%</small>
                          </td>
                          <td className="wrap-cell">
                            {r.remarks || "No remarks added."}
                          </td>
                          {staff && (
                            <td>
                              <Button
                                onClick={() =>
                                  setEdit({
                                    module: "examination_results",
                                    row: r,
                                  })
                                }
                              >
                                Edit marks
                              </Button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty
                title="Your results are on their way"
                text="Published examination marks will appear here."
              />
            )}
          </Panel>
        </>
      )}
      {edit && <ResourceDialog {...edit} onClose={() => setEdit(null)} />}
    </>
  );
}
