import { useState } from "react";
import toast from "react-hot-toast";
import { useWorkspace } from "./WorkspaceContext";
import { Modal, Button, Badge } from "./UI";
import { api, message } from "../services/api";
export default function PersonOnboarding({ module, onClose }) {
  const { data, lookup, refresh } = useWorkspace();
  const role = { students: "STUDENT", teachers: "TEACHER", parents: "PARENT" }[
    module
  ];
  const label = { students: "student", teachers: "teacher", parents: "parent" }[
    module
  ];
  const [v, setV] = useState({
      name: "",
      email: "",
      password: "",
      phone: "",
      class_id: "",
      section_id: "",
      parent_id: "",
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [progress, setProgress] = useState({});
  const requestedAccount = (data.users || []).find((account) =>
    !account.enabled && account.role === role && account.email.toLowerCase() === v.email.trim().toLowerCase() && !(data[module] || []).some((person) => person.user_id === account.id)
  );
  function field(k, value) {
    setV((old) => ({
      ...old,
      [k]: value,
      ...(k === "class_id" ? { section_id: "" } : {}),
    }));
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    let state = { ...progress };
    const remember = (key, value) => {
      state[key] = value;
      setProgress({ ...state });
    };
    try {
      if (!state.account && requestedAccount) remember("account", requestedAccount);
      if (!state.account) {
        const { data: account } = await api.post("/users", {
          name: v.name,
          email: v.email,
          password: v.password,
          role,
          enabled: false,
        });
        remember("account", account);
      }
      if (!state.profile) {
        const payload = {
          name: v.name,
          user_id: state.account.id,
          phone: v.phone,
        };
        if (role === "STUDENT")
          Object.assign(payload, {
            admission_no: v.admission_no,
            date_of_birth: v.date_of_birth,
          });
        if (role === "TEACHER")
          Object.assign(payload, {
            employee_no: v.employee_no,
            qualification: v.qualification,
          });
        const { data: profile } = await api.post("/records/" + module, payload);
        remember("profile", profile);
      }
      if (role === "STUDENT" && !state.enrolment) {
        await api.post("/records/enrolments", {
          student_id: state.profile.id,
          class_id: Number(v.class_id),
          section_id: Number(v.section_id),
          academic_year_id: lookup("classes", v.class_id).academic_year_id,
          roll_number: v.roll_number,
        });
        remember("enrolment", true);
      }
      if (role === "STUDENT" && v.parent_id && !state.family) {
        await api.post("/records/student_parents", {
          student_id: state.profile.id,
          parent_id: Number(v.parent_id),
          relationship: "Guardian",
        });
        remember("family", true);
      }
      await api.put("/users/" + state.account.id, {
        name: state.account.name,
        email: state.account.email,
        role,
        enabled: true,
        password: null,
      });
      toast.success("The " + label + " is ready to join your campus");
      refresh();
      onClose();
    } catch (e) {
      setError(
        message(e) +
          (state.account
            ? " The account is safely saved but remains disabled until setup finishes. Correct the details and retry."
            : ""),
      );
    } finally {
      setBusy(false);
    }
  }
  const input = (name, title, kind = "text", required = true) => (
    <label key={name}>
      {title}
      {required ? " *" : ""}
      <input
        type={kind}
        value={v[name] || ""}
        onChange={(e) => field(name, e.target.value)}
        required={required}
        disabled={
          busy ||
          (name === "password" && !!requestedAccount) ||
          (!!progress.account &&
            ["name", "email", "password"].includes(name)) ||
          (!!progress.profile &&
            [
              "admission_no",
              "date_of_birth",
              "phone",
              "employee_no",
              "qualification",
            ].includes(name))
        }
        minLength={name === "password" ? 10 : undefined}
        maxLength={name === "password" ? 72 : 200}
        max={
          name === "date_of_birth"
            ? new Date().toLocaleDateString("en-CA")
            : undefined
        }
      />
    </label>
  );
  return (
    <Modal
      title={"Welcome a new " + label}
      description="Create the login and campus profile together. Student setup also includes class enrolment."
      onClose={onClose}
      wide
    >
      <form onSubmit={submit}>
        {error && (
          <div role="alert" className="form-error">
            {error}
          </div>
        )}
        <div className="onboarding-step">
          <Badge tone="purple">1</Badge>
          <h3>Login & contact details</h3>
        </div>
        {requestedAccount && <p className="success-box" role="status">Existing access request found. This setup will link and activate that account, keeping the password they created.</p>}
        <div className="fields">
          {input("name", "Full name")}
          {input("email", "Email address", "email")}
          {input("password", "Initial password", "password", !requestedAccount)}
          {input("phone", "Contact number", "tel", false)}
        </div>
        <div className="onboarding-step">
          <Badge tone="green">2</Badge>
          <h3>
            {role === "STUDENT"
              ? "Student & academic details"
              : role === "TEACHER"
                ? "Teaching profile"
                : "Family connection"}
          </h3>
        </div>
        <div className="fields">
          {role === "STUDENT" ? (
            <>
              {input("admission_no", "Admission number")}
              {input("date_of_birth", "Date of birth", "date")}
              <label>
                Class *
                <select
                  required
                  value={v.class_id}
                  disabled={busy || progress.enrolment}
                  onChange={(e) => field("class_id", e.target.value)}
                >
                  <option value="">Choose class</option>
                  {data.classes?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Section *
                <select
                  required
                  value={v.section_id}
                  disabled={busy || progress.enrolment}
                  onChange={(e) => field("section_id", e.target.value)}
                >
                  <option value="">Choose section</option>
                  {data.sections
                    ?.filter((s) => String(s.class_id) === v.class_id)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </select>
              </label>
              {input("roll_number", "Roll number")}
              <label>
                Link an existing parent <small>(optional)</small>
                <select
                  value={v.parent_id}
                  disabled={busy || progress.family}
                  onChange={(e) => field("parent_id", e.target.value)}
                >
                  <option value="">Link later</option>
                  {data.parents?.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : role === "TEACHER" ? (
            <>
              {input("employee_no", "Employee number")}
              {input("qualification", "Qualification", "text", false)}
            </>
          ) : (
            <p className="helper full">
              After adding this parent, use Family connections to link their
              verified children. Parents can only see children linked by an
              administrator.
            </p>
          )}
        </div>
        <p className="helper">
          The account is activated after all setup steps succeed. Share initial
          sign-in details privately and ask the person to change their password.
        </p>
        <footer>
          <Button
            type="button"
            disabled={busy}
            onClick={() => {
              if (progress.account) refresh();
              onClose();
            }}
          >
            Close
          </Button>
          <Button variant="primary" disabled={busy}>
            {busy
              ? "Setting up account…"
              : progress.account
                ? "Finish setup"
                : "Create " + label}
          </Button>
        </footer>
      </form>
    </Modal>
  );
}
