import { useState, useEffect } from "react";
import { Link, NavLink, Outlet, Navigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardCheck,
  CalendarDays,
  ChartNoAxesCombined,
  Wallet,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  GraduationCap,
  ShieldCheck,
  RefreshCw,
  Search,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { WorkspaceProvider, useWorkspace } from "./WorkspaceContext";
import { Logo, Loading, Button } from "./UI";
import { roleName, initials } from "./model";
const navs = {
  ADMIN: [
    ["Campus overview", "", LayoutDashboard],
    ["Students", "students", Users],
    ["Teachers & parents", "teachers", GraduationCap],
    ["Classes & subjects", "classes", BookOpen],
    ["Attendance", "attendance", ClipboardCheck],
    ["Assignments", "assignments", BookOpen],
    ["Exams & results", "examinations", CalendarDays],
    ["Fees & payments", "fee_structures", Wallet],
    ["Announcements", "announcements", Bell],
    ["Reports", "reports", ChartNoAxesCombined],
  ],
  TEACHER: [
    ["My day", "", LayoutDashboard],
    ["My classes", "classes", BookOpen],
    ["My students", "students", Users],
    ["Class attendance", "attendance", ClipboardCheck],
    ["Assignments & reviews", "assignments", BookOpen],
    ["Exams & marks", "examinations", CalendarDays],
    ["Announcements", "announcements", Bell],
    ["Class reports", "reports", ChartNoAxesCombined],
  ],
  STUDENT: [
    ["My dashboard", "", LayoutDashboard],
    ["My learning", "classes", BookOpen],
    ["Attendance", "attendance", ClipboardCheck],
    ["Assignments", "assignments", BookOpen],
    ["Exams & results", "examinations", CalendarDays],
    ["Fees & receipts", "fee_structures", Wallet],
    ["Announcements", "announcements", Bell],
  ],
  PARENT: [
    ["Family overview", "", LayoutDashboard],
    ["My children", "students", Users],
    ["Learning & subjects", "classes", BookOpen],
    ["Attendance", "attendance", ClipboardCheck],
    ["Assignments", "assignments", BookOpen],
    ["Exams & results", "examinations", CalendarDays],
    ["Fees & receipts", "fee_structures", Wallet],
    ["Announcements", "announcements", Bell],
  ],
};
export default function Shell() {
  return (
    <WorkspaceProvider>
      <WorkspaceShell />
    </WorkspaceProvider>
  );
}
function WorkspaceShell() {
  const w = useWorkspace();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false),
    [setup, setSetup] = useState(false);
  const location = useLocation();
  const institution = w.data.institutions?.[0];
  const unread =
    w.data.notifications?.filter(
      (n) => n.status === "UNREAD" && n.user_id === user.id,
    ).length || 0;
  const active = location.pathname.split("/")[2] || "";
  const hasData = Object.keys(w.data).length > 0;
  const relatedPages = {
    teachers: ["parents"],
    classes: ["subjects", "sections", "enrolments"],
    attendance: ["attendance-sheet"],
    assignments: ["assignment_submissions"],
    examinations: ["examination_results"],
    fee_structures: ["fee_payments"],
  };
  useEffect(() => {
    if (
      [
        "institutions",
        "academic_years",
        "sections",
        "subjects",
        "enrolments",
        "student_parents",
        "users",
        "parents",
      ].includes(active)
    )
      setSetup(true);
  }, [active]);
  return (
    <div className={"campus-app role-" + user.role.toLowerCase()}>
      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}
      <aside className={"campus-sidebar " + (open ? "is-open" : "")}>
        <Link to="/app" className="sidebar-logo">
          <Logo />
        </Link>
        <button
          className="icon-button nav-close"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        >
          <X />
        </button>
        <div className="portal-label">
          <span className="portal-square">
            <ShieldCheck size={18} />
          </span>
          <div>
            <strong>{roleName[user.role]} portal</strong>
            <small>YOUR CONNECTED CAMPUS</small>
          </div>
        </div>
        <nav aria-label="Main navigation">
          <span className="nav-section-label">WORKSPACE</span>
          {navs[user.role].map(([label, path, Icon]) => (
            <NavLink
              key={path}
              end
              className={({ isActive }) =>
                isActive || relatedPages[path]?.includes(active) ? "active" : ""
              }
              to={"/app" + (path ? "/" + path : "")}
              onClick={() => setOpen(false)}
            >
              <Icon size={20} />
              <span>{label}</span>
              {path === "assignments" &&
                user.role === "TEACHER" &&
                w.data.assignment_submissions?.some(
                  (s) => s.marks === null,
                ) && (
                  <b className="nav-count">
                    {
                      w.data.assignment_submissions.filter(
                        (s) => s.marks === null,
                      ).length
                    }
                  </b>
                )}
            </NavLink>
          ))}
          {user.role === "ADMIN" && (
            <>
              <button
                className="nav-expand"
                onClick={() => setSetup(!setup)}
                aria-expanded={setup}
              >
                <Settings size={20} />
                <span>Campus setup</span>
                <ChevronDown size={16} />
              </button>
              {setup && (
                <div className="setup-links">
                  {[
                    "institutions",
                    "academic_years",
                    "sections",
                    "subjects",
                    "enrolments",
                    "student_parents",
                    "users",
                    "parents",
                  ].map((m) => (
                    <NavLink
                      key={m}
                      to={"/app/" + m}
                      onClick={() => setOpen(false)}
                    >
                      {{
                        institutions: "Institution settings",
                        academic_years: "Academic years",
                        student_parents: "Family connections",
                        users: "User accounts",
                      }[m] || m.replace(/^./, (x) => x.toUpperCase())}
                    </NavLink>
                  ))}
                </div>
              )}
            </>
          )}
        </nav>
        <div className="sidebar-help">
          <BookOpen size={22} />
          <strong>One campus. Everyone connected.</strong>
          <span>Thoughtfully built by AXIOM INFOTECH</span>
        </div>
        <Link
          className="sidebar-account"
          to="/app/profile"
          onClick={() => setOpen(false)}
        >
          <span className="person-avatar">{initials(user.name)}</span>
          <div>
            <strong>{user.name}</strong>
            <small>My profile & security</small>
          </div>
          <Settings size={17} />
        </Link>
        <button className="signout" onClick={logout}>
          <LogOut size={17} /> Sign out
        </button>
      </aside>
      <div className="campus-body">
        <header className="workspace-header">
          <div>
            <button
              className="icon-button mobile-toggle"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <div className="campus-name">
              <span className="campus-monogram">
                {institution?.name?.[0] || "E"}
              </span>
              <div>
                <strong>{institution?.name || "Your institution"}</strong>
                <small>
                  {w.data.academic_years?.[0]?.name || "Academic workspace"}
                </small>
              </div>
            </div>
          </div>
          <div className="header-tools">
            {user.role === "PARENT" && w.data.students?.length > 0 && (
              <label className="child-switcher">
                <Users size={18} />
                <select
                  aria-label="Choose child"
                  value={w.childId}
                  onChange={(e) => w.setChildId(e.target.value)}
                >
                  {w.data.students.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              className="icon-button"
              aria-label="Refresh campus data"
              onClick={w.refresh}
            >
              <RefreshCw
                size={19}
                className={w.loading || w.syncing ? "spin" : ""}
              />
            </button>
            <Link
              aria-label="Notifications"
              className="notification-link"
              to="/app/notifications"
            >
              <Bell size={21} />
              {unread > 0 && <span>{unread}</span>}
            </Link>
            <Link
              to="/app/profile"
              className="person-avatar"
              aria-label="My profile"
            >
              {initials(user.name)}
            </Link>
          </div>
        </header>
        {user.role === "PARENT" && w.data.students?.length > 0 && (
          <div className="mobile-child-bar">
            <label>
              Viewing information for
              <select
                aria-label="Choose child for this page"
                value={w.childId}
                onChange={(e) => w.setChildId(e.target.value)}
              >
                {w.data.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        <main className="workspace-main">
          {w.error && hasData && (
            <div className="connection-notice" role="status">
              <div>
                <strong>Connection interrupted</strong>
                <p>
                  Your last loaded information is still here. Reconnect before
                  saving changes.
                </p>
              </div>
              <Button onClick={w.refresh} disabled={w.syncing}>
                {w.syncing ? "Reconnecting…" : "Reconnect"}
              </Button>
            </div>
          )}
          {w.error && !hasData ? (
            <div className="blank-state">
              <h2>We couldn’t load your campus information</h2>
              <p>{w.error}</p>
              <Button onClick={w.refresh}>Try again</Button>
            </div>
          ) : w.loading ? (
            <Loading />
          ) : (
            <Outlet />
          )}
        </main>
        <footer className="workspace-footer">
          <span>EduManage · {roleName[user.role]} portal</span>
          <span>Made for better school days · AXIOM INFOTECH</span>
        </footer>
      </div>
    </div>
  );
}
