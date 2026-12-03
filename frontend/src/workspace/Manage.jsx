import { useState } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Plus,
  Download,
  Users,
  Pencil,
  Trash2,
  Filter,
  BookOpen,
  Mail,
  Phone,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Panel, Badge, Empty, Button, Modal, Tabs } from "./UI";
import ResourceDialog from "./ResourceDialog";
import PersonOnboarding from "./PersonOnboarding";
import metadata from "../utils/resources.json";
import {
  friendly,
  fieldName,
  prettyDate,
  initials,
  csvExport,
  attendanceRate,
  resourceAction,
} from "./model";
import { canWrite, money } from "../utils/navigation";
import { api, message } from "../services/api";
export default function Manage({ resource }) {
  const { module: param } = useParams();
  const [query] = useSearchParams();
  const module = resource || param;
  const w = useWorkspace();
  const { user, visible, nameOf, lookup, studentClass, refresh } = w;
  const [search, setSearch] = useState(query.get("search") || ""),
    [classId, setClass] = useState(""),
    [editing, setEditing] = useState(null),
    [view, setView] = useState(null),
    [onboarding, setOnboarding] = useState(false),
    [deleting, setDeleting] = useState(null),
    [page, setPage] = useState(0),
    [sort, setSort] = useState("id"),
    [desc, setDesc] = useState(false);
  const fields =
    module === "users"
      ? [
          ["name", "text"],
          ["email", "email"],
          ["role", "text"],
          ["enabled", "boolean"],
        ]
      : metadata[module];
  if (!fields) return <Empty title="Page not found" />;
  const role = user.role;
  const writable = canWrite(role, module);
  const people = ["students", "teachers", "parents"].includes(module);
  const format = (row, [name, kind]) =>
    metadata[kind] || kind === "users"
      ? nameOf(kind, row[name])
      : kind === "date"
        ? prettyDate(row[name])
        : kind === "money"
          ? money(row[name])
          : kind === "boolean"
            ? row[name]
              ? "Active"
              : "Awaiting approval"
            : String(row[name] ?? "—");
  const rows = (
    module === "students" && role === "PARENT"
      ? w.data.students || []
      : visible(module)
  )
    .filter(
      (row) =>
        !classId ||
        (row.class_id
          ? String(row.class_id) === classId
          : module === "students"
            ? String(studentClass(row.id)?.id) === classId
            : true),
    )
    .filter((row) =>
      fields
        .map((f) => format(row, f))
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
    .sort(
      (a, b) =>
        String(a[sort] ?? "").localeCompare(String(b[sort] ?? ""), undefined, {
          numeric: true,
        }) * (desc ? -1 : 1),
    );
  const shown = rows.slice(page * 10, page * 10 + 10);
  const exportedFields = fields.filter(([n]) => n !== "user_id");
  async function remove() {
    try {
      await api.delete(`/records/${module}/${deleting.id}`);
      toast.success("Removed successfully");
      setDeleting(null);
      refresh();
    } catch (e) {
      toast.error(message(e));
    }
  }
  const displayFields = fields.filter(
    ([n]) =>
      !["user_id", "description", "content", "feedback", "message"].includes(n),
  );
  const title =
    module === "students" && role === "PARENT"
      ? "My children"
      : module === "teachers"
        ? "Teachers & parents"
        : friendly[module];
  return (
    <>
      <PageTitle
        kicker={
          role === "ADMIN"
            ? "PEOPLE & CAMPUS MANAGEMENT"
            : "YOUR CAMPUS CONNECTIONS"
        }
        title={title}
        description={
          people
            ? module === "students"
              ? "A little more personal. Every learner, their details, and their progress."
              : "The people who help your campus thrive."
            : "Keep your institution organized with clear, connected information."
        }
        action={
          <>
            <Button
              onClick={() =>
                csvExport(
                  "EduManage-" + module,
                  exportedFields.map((f) => fieldName(f[0])),
                  rows.map((r) => exportedFields.map((f) => format(r, f))),
                )
              }
            >
              <Download size={17} />
              Export
            </Button>
            {writable && (
              <Button
                variant="primary"
                onClick={() => (people ? setOnboarding(true) : setEditing({}))}
              >
                <Plus size={18} />
                {resourceAction(module)}
              </Button>
            )}
          </>
        }
      />
      {["teachers", "parents"].includes(module) && role === "ADMIN" && (
        <div className="link-tabs">
          <Link
            className={module === "teachers" ? "active" : ""}
            to="/app/teachers"
          >
            Teaching team
          </Link>
          <Link
            className={module === "parents" ? "active" : ""}
            to="/app/parents"
          >
            Parents & guardians
          </Link>
          <Link to="/app/student_parents">Family connections</Link>
        </div>
      )}
      <div className="filter-bar">
        <div className="search-input">
          <Search size={19} />
          <input
            aria-label="Search records"
            placeholder={"Search " + title.toLowerCase() + "…"}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
        {(module === "students" || fields.some((f) => f[0] === "class_id")) && (
          <select
            aria-label="Choose class"
            value={classId}
            onChange={(e) => {
              setClass(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All classes</option>
            {visible("classes").map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        <span className="record-count">
          {rows.length} {rows.length === 1 ? "person" : "records"}
        </span>
      </div>
      {people ? (
        <div className="people-grid">
          {shown.map((person, index) => {
            const cls = module === "students" ? studentClass(person.id) : null;
            const at =
              module === "students"
                ? attendanceRate(
                    w.data.attendance?.filter(
                      (a) => a.student_id === person.id,
                    ) || [],
                  )
                : null;
            const assigned =
              module === "teachers"
                ? w.data.subjects?.filter((s) => s.teacher_id === person.id)
                : [];
            const children =
              module === "parents"
                ? w.data.student_parents?.filter(
                    (p) => p.parent_id === person.id,
                  )
                : [];
            return (
              <article className="person-card" key={person.id}>
                <div className="person-card-top">
                  <span className={"person-avatar large hue-" + (index % 4)}>
                    {initials(person.name)}
                  </span>
                  <Badge tone="green">
                    {module === "students"
                      ? "Student"
                      : module === "teachers"
                        ? "Faculty"
                        : "Guardian"}
                  </Badge>
                </div>
                <h2>{person.name}</h2>
                <p>
                  {cls?.name || person.qualification || "Parent & guardian"}
                </p>
                <div className="person-meta">
                  <span>
                    <GraduationCap size={16} />
                    {person.admission_no ||
                      person.employee_no ||
                      `${children?.length || 0} linked children`}
                  </span>
                  {person.phone && person.phone !== "0000000000" && (
                    <span>
                      <Phone size={16} />
                      {person.phone}
                    </span>
                  )}
                  {at !== null && (
                    <span>
                      <BookOpen size={16} />
                      {at}% attendance
                    </span>
                  )}
                  {assigned?.length > 0 && (
                    <span>
                      <BookOpen size={16} />
                      {assigned.length} assigned subject
                      {assigned.length === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
                <footer>
                  <Button onClick={() => setView(person)}>View profile</Button>
                  {writable && (
                    <button
                      className="icon-button"
                      aria-label={"Edit " + person.name}
                      onClick={() => setEditing(person)}
                    >
                      <Pencil size={17} />
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <Panel>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  {displayFields.map(([name]) => (
                    <th key={name}>
                      <button
                        onClick={() => {
                          setSort(name);
                          setDesc(sort === name ? !desc : false);
                        }}
                      >
                        {fieldName(name)}{" "}
                        {sort === name ? (desc ? "↓" : "↑") : ""}
                      </button>
                    </th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row.id}>
                    {displayFields.map((f, i) => (
                      <td key={f[0]}>
                        {["status", "role", "enabled"].includes(f[0]) ? (
                          <Badge
                            tone={row[f[0]] === "UNREAD" ? "orange" : "purple"}
                          >
                            {format(row, f)}
                          </Badge>
                        ) : (
                          <span className={i === 0 ? "strong-text" : ""}>
                            {format(row, f)}
                          </span>
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="table-actions">
                        <Button
                          onClick={() =>
                            setEditing({ ...row, _readOnly: !writable })
                          }
                        >
                          {writable ? "Edit" : "View"}
                        </Button>
                        {role === "ADMIN" && module !== "users" && (
                          <button
                            className="icon-button danger"
                            aria-label="Delete record"
                            onClick={() => setDeleting(row)}
                          >
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {!rows.length && (
        <Empty
          title={"No " + title.toLowerCase() + " found"}
          text="Try another search or class, or add the first record."
        />
      )}
      <div className="list-footer">
        <span>
          Showing {rows.length ? Math.min(page * 10 + 1, rows.length) : 0}–
          {Math.min((page + 1) * 10, rows.length)} of {rows.length}
        </span>
        <div className="actions">
          <Button disabled={page === 0} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <Button
            disabled={(page + 1) * 10 >= rows.length}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
      {onboarding && (
        <PersonOnboarding
          module={module}
          onClose={() => setOnboarding(false)}
        />
      )}
      {editing && (
        <ResourceDialog
          module={module}
          row={editing}
          readOnly={editing._readOnly}
          onClose={() => setEditing(null)}
        />
      )}
      {view && (
        <Modal
          title={view.name}
          description={
            module === "students"
              ? studentClass(view.id)?.name || "Student profile"
              : "Campus profile"
          }
          onClose={() => setView(null)}
          wide
        >
          <div className="profile-summary">
            <span className="person-avatar extra-large">
              {initials(view.name)}
            </span>
            <div>
              <Badge tone="green">{module.slice(0, -1)}</Badge>
              <p>{view.admission_no || view.employee_no || "Family profile"}</p>
            </div>
          </div>
          <div className="detail-grid">
            {fields
              .filter(([n]) => n !== "user_id")
              .map((f) => (
                <div key={f[0]}>
                  <span>{fieldName(f[0])}</span>
                  <strong>{format(view, f)}</strong>
                </div>
              ))}
          </div>
          {module === "students" && (
            <>
              <h3>Academic details</h3>
              <div className="detail-grid">
                {(w.data.enrolments || [])
                  .filter((e) => e.student_id === view.id)
                  .map((e) => (
                    <div key={e.id}>
                      <span>
                        {nameOf("academic_years", e.academic_year_id)}
                      </span>
                      <strong>
                        {nameOf("classes", e.class_id)} · Section{" "}
                        {nameOf("sections", e.section_id)}
                      </strong>
                      <small>Roll number {e.roll_number}</small>
                    </div>
                  ))}
              </div>
              {role === "ADMIN" && (
                <div className="helper">
                  Family connections:{" "}
                  {(w.data.student_parents || [])
                    .filter((p) => p.student_id === view.id)
                    .map((p) => nameOf("parents", p.parent_id))
                    .join(", ") || "No guardian linked yet"}
                </div>
              )}
            </>
          )}
          <footer>
            <Button onClick={() => setView(null)}>Close</Button>
            {writable && (
              <Button
                variant="primary"
                onClick={() => {
                  setEditing(view);
                  setView(null);
                }}
              >
                Edit profile
              </Button>
            )}
          </footer>
        </Modal>
      )}
      {deleting && (
        <Modal
          title="Remove this record?"
          description="This action removes the record. Linked records must be updated first."
          onClose={() => setDeleting(null)}
        >
          <footer>
            <Button onClick={() => setDeleting(null)}>Keep record</Button>
            <Button variant="danger" onClick={remove}>
              Remove record
            </Button>
          </footer>
        </Modal>
      )}
    </>
  );
}
