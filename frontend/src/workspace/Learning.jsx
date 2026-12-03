import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Users, GraduationCap, Plus } from "lucide-react";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Panel, Badge, Empty, Button } from "./UI";
import ResourceDialog from "./ResourceDialog";
export default function Learning() {
  const { visible, data, lookup, user, studentClass, ownStudent } =
    useWorkspace();
  const [edit, setEdit] = useState(null);
  const [selected, setSelected] = useState("");
  const classes = visible("classes");
  return (
    <>
      <PageTitle
        kicker="A PLACE FOR EVERY LEARNER"
        title={
          user.role === "ADMIN"
            ? "Classes & subjects"
            : user.role === "TEACHER"
              ? "My classes"
              : "My learning"
        }
        description="Your classes, the subjects you study, and the teachers who make it happen."
        action={
          user.role === "ADMIN" && (
            <Button
              variant="primary"
              onClick={() => setEdit({ module: "classes" })}
            >
              <Plus size={18} />
              Add class
            </Button>
          )
        }
      />
      {user.role === "ADMIN" && (
        <div className="link-tabs">
          <Link className="active" to="/app/classes">
            Class overview
          </Link>
          <Link to="/app/subjects">Subjects</Link>
          <Link to="/app/sections">Sections</Link>
          <Link to="/app/enrolments">Enrolments</Link>
          <Link to="/app/academic_years">Academic years</Link>
        </div>
      )}
      <div className="class-grid">
        {classes.map((c, index) => {
          const subjects = visible("subjects").filter(
            (s) => s.class_id === c.id,
          );
          const students =
            data.enrolments?.filter((e) => e.class_id === c.id) || [];
          return (
            <article className="class-card surface" key={c.id}>
              <div className={"class-art hue-" + (index % 4)}>
                <span>
                  <BookOpen size={34} />
                </span>
                <Badge>
                  {
                    data.academic_years?.find(
                      (y) => y.id === c.academic_year_id,
                    )?.name
                  }
                </Badge>
              </div>
              <div className="class-details">
                <h2>{c.name}</h2>
                <div className="class-facts">
                  <span>
                    <BookOpen size={16} />
                    {subjects.length} subjects
                  </span>
                  <span>
                    <Users size={16} />
                    {["STUDENT", "PARENT"].includes(user.role)
                      ? "Your enrolled class"
                      : students.length + " students"}
                  </span>
                </div>
                <div className="subject-list">
                  {subjects.map((s) => (
                    <div key={s.id}>
                      <span className="subject-dot" />
                      <div>
                        <strong>{s.name}</strong>
                        <small>
                          {lookup("teachers", s.teacher_id)?.name ||
                            "Faculty assigned by institution"}
                        </small>
                      </div>
                      <span className="subject-code">{s.code}</span>
                    </div>
                  ))}
                </div>
                <footer>
                  {["ADMIN", "TEACHER"].includes(user.role) ? (
                    <Link className="button" to="/app/attendance-sheet">
                      Open class register
                    </Link>
                  ) : (
                    <Link className="button" to="/app/assignments">
                      View assignments
                    </Link>
                  )}
                  {user.role === "ADMIN" && (
                    <Button
                      onClick={() => setEdit({ module: "classes", row: c })}
                    >
                      Edit class
                    </Button>
                  )}
                </footer>
              </div>
            </article>
          );
        })}
      </div>
      {!classes.length && (
        <Empty
          title="Your learning space is being prepared"
          text="Your administrator will link your account to a class."
        />
      )}
      {edit && <ResourceDialog {...edit} onClose={() => setEdit(null)} />}
    </>
  );
}
