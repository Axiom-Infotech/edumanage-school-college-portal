import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  Wallet,
  CalendarDays,
  CheckCircle2,
  Clock,
  Plus,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Stat, Panel, Badge, Empty, ShortLink } from "./UI";
import {
  attendanceRate,
  mean,
  prettyDate,
  shortDate,
  today,
  initials,
} from "./model";
import { money } from "../utils/navigation";
export default function Home({ reports = false }) {
  const w = useWorkspace();
  const { user, visible, data, lookup, studentClass, ownStudent } = w;
  const role = user.role;
  const [classId, setClass] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState("");
  const all = (module) =>
    visible(module)
      .filter(
        (r) =>
          !classId ||
          (module === "students"
            ? studentClass(r.id)?.id === Number(classId)
            : r.class_id
              ? String(r.class_id) === classId
              : r.student_id
                ? studentClass(r.student_id)?.id === Number(classId)
                : module === "classes"
                  ? String(r.id) === classId
                  : true),
      )
      .filter(
        (r) =>
          !["attendance", "examination_results", "fee_payments"].includes(
            module,
          ) ||
          ((!from ||
            (r.attendance_date || r.payment_date || r.created_at)?.slice(
              0,
              10,
            ) >= from) &&
            (!to ||
              (r.attendance_date || r.payment_date || r.created_at)?.slice(
                0,
                10,
              ) <= to)),
      );
  const at = all("attendance"),
    rate = attendanceRate(at);
  const results = all("examination_results");
  const average = mean(
    results.map(
      (r) =>
        (Number(r.marks) /
          Number(lookup("examinations", r.examination_id)?.max_marks || 100)) *
        100,
    ),
  );
  const payments = all("fee_payments").reduce(
    (n, x) => n + Number(x.amount),
    0,
  );
  const fees = all("fee_structures").reduce(
    (n, x) =>
      n +
      Number(x.amount) *
        (ownStudent
          ? 1
          : all("enrolments").filter((e) => e.class_id === x.class_id).length),
    0,
  );
  const subjects = all("subjects");
  const assignments = all("assignments");
  const subs = all("assignment_submissions");
  const pending =
    role === "TEACHER"
      ? subs.filter((s) => s.marks === null).length
      : assignments.filter((a) => !subs.some((s) => s.assignment_id === a.id))
          .length;
  const exams = all("examinations")
    .filter((e) => e.exam_date >= today())
    .sort((a, b) => a.exam_date.localeCompare(b.exam_date));
  const attendanceChart = Object.values(
    at.reduce((acc, r) => {
      const k = r.attendance_date;
      acc[k] ??= { date: k, present: 0, total: 0 };
      acc[k].total++;
      if (["PRESENT", "LATE"].includes(r.status)) acc[k].present++;
      return acc;
    }, {}),
  )
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({
      date: shortDate(r.date),
      rate: Math.round((r.present / r.total) * 100),
    }));
  const performance = Object.values(
    results.reduce((acc, r) => {
      const exam = lookup("examinations", r.examination_id);
      if (!exam) return acc;
      const subject = lookup("subjects", exam.subject_id)?.name || "Subject";
      acc[subject] ??= { name: subject, scores: [] };
      acc[subject].scores.push(
        (Number(r.marks) / Number(exam.max_marks)) * 100,
      );
      return acc;
    }, {}),
  ).map((x) => ({ name: x.name, score: mean(x.scores) }));
  const metrics =
    role === "ADMIN"
      ? [
          [
            Users,
            "Total students",
            all("students").length,
            `${all("classes").length} active classes`,
            "purple",
          ],
          [
            GraduationCap,
            "Teaching team",
            all("teachers").length,
            "Supporting every learner",
            "blue",
          ],
          [
            ClipboardCheck,
            "Attendance",
            rate === null ? "—" : rate + "%",
            "Based on marked records",
            "green",
          ],
          [
            Wallet,
            "Fees collected",
            money(payments),
            "Payments in selected period",
            "orange",
          ],
        ]
      : role === "TEACHER"
        ? [
            [
              BookOpen,
              "My classes",
              all("classes").length,
              `${subjects.length} assigned subjects`,
              "purple",
            ],
            [
              Users,
              "My students",
              all("students").length,
              "Across your assigned classes",
              "blue",
            ],
            [
              MessageSquare,
              "Work to review",
              pending,
              "Ready for your feedback",
              "orange",
            ],
            [
              ClipboardCheck,
              "Class attendance",
              rate === null ? "—" : rate + "%",
              "Present and late records",
              "green",
            ],
          ]
        : [
            [
              ClipboardCheck,
              "Attendance",
              rate === null ? "—" : rate + "%",
              `${at.length} days marked`,
              "green",
            ],
            [
              BookOpen,
              "Assignments due",
              pending,
              "Tasks awaiting submission",
              "purple",
            ],
            [
              TrendingUp,
              "Academic average",
              results.length ? average + "%" : "—",
              `${results.length} published results`,
              "blue",
            ],
            [
              Wallet,
              "Outstanding fees",
              money(Math.max(0, fees - payments)),
              fees === payments
                ? "All recorded fees settled"
                : "View fee details for breakdown",
              "orange",
            ],
          ];
  const first = user.name.split(" ")[0];
  return (
    <>
      <PageTitle
        kicker={
          reports
            ? "UNDERSTAND YOUR CAMPUS"
            : role === "ADMIN"
              ? "YOUR CAMPUS AT A GLANCE"
              : role === "TEACHER"
                ? "A GOOD DAY TO MAKE A DIFFERENCE"
                : role === "PARENT"
                  ? "TOGETHER FOR THEIR TOMORROW"
                  : "YOUR NEXT CHAPTER STARTS TODAY"
        }
        title={
          reports
            ? "Reports & insights"
            : role === "PARENT"
              ? `${ownStudent?.name?.split(" ")[0] || "Your child"}’s learning journey`
              : `Hello, ${first}`
        }
        description={
          reports
            ? "Filter your records to explore attendance, learning progress and recorded payments."
            : role === "ADMIN"
              ? "A clear view of your people, learning, and the day ahead."
              : role === "TEACHER"
                ? "Your classes are ready. Let’s make today a great learning day."
                : role === "PARENT"
                  ? `Follow ${ownStudent?.name || "your child"}’s progress, one school day at a time.`
                  : "A little focus today. A little further tomorrow."
        }
        action={
          <>
            <span className="date-label">
              <CalendarDays size={17} />
              {prettyDate(today())}
            </span>
            {reports && (
              <button className="button" onClick={() => window.print()}>
                Print report
              </button>
            )}
          </>
        }
      />
      {role === "PARENT" && (
        <div className="children-row">
          {data.students?.map((s) => (
            <button
              key={s.id}
              className={
                "child-card " + (s.id === ownStudent?.id ? "selected" : "")
              }
              onClick={() => w.setChildId(String(s.id))}
            >
              <span className="person-avatar">{initials(s.name)}</span>
              <div>
                <strong>{s.name}</strong>
                <small>
                  {studentClass(s.id)?.name || "Awaiting enrolment"}
                </small>
              </div>
              {s.id === ownStudent?.id && <CheckCircle2 size={18} />}
            </button>
          ))}
        </div>
      )}
      {(["ADMIN", "TEACHER"].includes(role) || reports) && (
        <div className="filter-bar">
          <select
            aria-label="Filter dashboard class"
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
          <label>
            From
            <input
              aria-label="Report from date"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            To
            <input
              aria-label="Report to date"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          {(classId || from || to) && (
            <button
              className="inline-link"
              onClick={() => {
                setClass("");
                setFrom("");
                setTo("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
      <div className="metrics-row">
        {metrics.map(([Icon, label, value, note, tone]) => (
          <Stat
            key={label}
            icon={Icon}
            label={label}
            value={value}
            note={note}
            tone={tone}
          />
        ))}
      </div>
      <div className="home-grid">
        <div className="home-main">
          <section className="welcome-banner">
            <div>
              <Badge tone="light">
                {role === "ADMIN"
                  ? "A little less admin. A lot more possibility."
                  : role === "TEACHER"
                    ? "Every student, seen and supported."
                    : role === "PARENT"
                      ? "Stay close to the moments that matter."
                      : "Your future is a work in progress."}
              </Badge>
              <h2>
                {role === "ADMIN"
                  ? "Everything your campus needs.\nOne thoughtful workspace."
                  : role === "TEACHER"
                    ? "More time to teach.\nMore room to inspire."
                    : role === "PARENT"
                      ? "Small steps.\nWonderful progress."
                      : "Make room for\nsomething great."}
              </h2>
              <Link
                className="button white"
                to={
                  "/app/" +
                  (role === "ADMIN"
                    ? "students"
                    : role === "TEACHER"
                      ? "attendance-sheet"
                      : role === "PARENT"
                        ? "examination_results"
                        : "assignments")
                }
              >
                {role === "ADMIN"
                  ? "Manage students"
                  : role === "TEACHER"
                    ? "Open class register"
                    : role === "PARENT"
                      ? "View academic progress"
                      : "See my assignments"}
              </Link>
            </div>
            <div className="campus-art" aria-hidden="true">
              <span className="art-orbit" />
              <span className="art-book">
                <BookOpen size={76} />
              </span>
              <span className="art-note">
                <CheckCircle2 size={24} /> Ready for a better day
              </span>
              <span className="art-spark">✦</span>
            </div>
          </section>
          <Panel
            title={
              role === "TEACHER"
                ? "Your teaching toolkit"
                : "Your quick actions"
            }
            subtitle="The things you need, right where you need them."
          >
            <div className="quick-actions">
              {(role === "ADMIN"
                ? [
                    [Users, "Students", "Add and manage learners", "students"],
                    [
                      ClipboardCheck,
                      "Attendance",
                      "Open the class register",
                      "attendance-sheet",
                    ],
                    [
                      Wallet,
                      "Fee records",
                      "Manage balances & payments",
                      "fee_structures",
                    ],
                  ]
                : role === "TEACHER"
                  ? [
                      [
                        ClipboardCheck,
                        "Take attendance",
                        "One class, one simple register",
                        "attendance-sheet",
                      ],
                      [
                        BookOpen,
                        "Set an assignment",
                        "Give your class a new task",
                        "assignments",
                      ],
                      [
                        MessageSquare,
                        "Review work",
                        `${pending} submissions await feedback`,
                        "assignment_submissions",
                      ],
                    ]
                  : [
                      [
                        BookOpen,
                        "Assignments",
                        `${pending} tasks to follow up`,
                        "assignments",
                      ],
                      [
                        CalendarDays,
                        "Examinations",
                        `${exams.length} upcoming assessments`,
                        "examinations",
                      ],
                      [
                        Wallet,
                        "Fees & receipts",
                        "See balances and past payments",
                        "fee_structures",
                      ],
                    ]
              ).map(([Icon, t, d, path], i) => (
                <Link key={t} to={"/app/" + path}>
                  <span className={"action-icon tone-" + i}>
                    <Icon size={24} />
                  </span>
                  <strong>{t}</strong>
                  <p>{d}</p>
                </Link>
              ))}
            </div>
          </Panel>
          <Panel
            title="Attendance trends"
            subtitle="Present and late marks as a share of all marked records."
            action={<ShortLink to="/app/attendance">View attendance</ShortLink>}
          >
            {attendanceChart.length ? (
              <div className="big-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={attendanceChart}>
                    <defs>
                      <linearGradient
                        id="attendanceFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#7660db"
                          stopOpacity={0.22}
                        />
                        <stop
                          offset="100%"
                          stopColor="#7660db"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="#ececf2"
                    />
                    <XAxis
                      dataKey="date"
                      minTickGap={25}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 13, fill: "#7d8191" }}
                    />
                    <YAxis
                      width={40}
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 13, fill: "#7d8191" }}
                    />
                    <Tooltip />
                    <Area
                      dataKey="rate"
                      name="Attendance %"
                      type="monotone"
                      stroke="#7660db"
                      strokeWidth={3}
                      fill="url(#attendanceFill)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Empty
                title="No attendance in this period"
                text="Choose another date range, or mark your first class register."
              />
            )}
          </Panel>
          {reports && (
            <Panel
              title="Academic performance"
              subtitle="Average percentage by subject."
            >
              {performance.length ? (
                <div className="big-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performance}>
                      <CartesianGrid vertical={false} strokeDasharray="4 4" />
                      <XAxis dataKey="name" fontSize={13} />
                      <YAxis domain={[0, 100]} fontSize={13} />
                      <Tooltip />
                      <Bar
                        dataKey="score"
                        name="Average %"
                        fill="#64b8a7"
                        radius={[8, 8, 0, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <Empty title="Results aren’t published yet" />
              )}
            </Panel>
          )}
        </div>
        <div className="home-aside">
          <Panel
            title="Coming up"
            subtitle="A little preparation goes a long way."
            action={<ShortLink to="/app/examinations">View all</ShortLink>}
          >
            {exams.length ? (
              exams.slice(0, 3).map((e) => (
                <div className="upcoming-item" key={e.id}>
                  <div className="date-block">
                    <small>
                      {new Date(e.exam_date).toLocaleDateString("en-IN", {
                        month: "short",
                      })}
                    </small>
                    <b>{e.exam_date.slice(-2)}</b>
                  </div>
                  <div>
                    <strong>{lookup("subjects", e.subject_id)?.name}</strong>
                    <p>{e.name}</p>
                    <small>
                      {e.start_time} · {e.room}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <Empty
                title="A little breathing room"
                text="No upcoming examinations are scheduled."
              />
            )}
          </Panel>
          <Panel
            title="Noticeboard"
            subtitle="Good to know around campus."
            action={<ShortLink to="/app/announcements">View all</ShortLink>}
          >
            {visible("announcements")
              .slice(-3)
              .reverse()
              .map((a, i) => (
                <article className="notice-item" key={a.id}>
                  <Badge tone={["purple", "green", "orange"][i % 3]}>
                    {a.audience === "ALL"
                      ? "Campus update"
                      : a.audience.toLowerCase() + " notice"}
                  </Badge>
                  <h3>{a.title}</h3>
                  <p>{a.content}</p>
                  <small>{prettyDate(a.created_at)}</small>
                </article>
              ))}
          </Panel>
          <div className="gentle-note">
            <GraduationCap size={28} />
            <h3>Good things grow here.</h3>
            <p>
              A connected school day makes space for what matters: learning.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
