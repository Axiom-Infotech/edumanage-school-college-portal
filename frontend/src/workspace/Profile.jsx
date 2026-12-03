import { useState } from "react";
import toast from "react-hot-toast";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Panel, Badge, Button } from "./UI";
import { initials, roleName, fieldName, prettyDate } from "./model";
import { api, message } from "../services/api";
export default function Profile() {
  const { user, data, studentClass } = useWorkspace();
  const table = { TEACHER: "teachers", STUDENT: "students", PARENT: "parents" }[
    user.role
  ];
  const person = data[table]?.find((p) => p.user_id === user.id);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function change(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    try {
      await api.post("/auth/password", Object.fromEntries(new FormData(form)));
      toast.success("Your password has been updated");
      form.reset();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        kicker="YOUR PERSONAL SPACE"
        title="My profile & security"
        description="Your details, your campus connection, and your sign-in security."
      />
      <div className="profile-layout">
        <Panel>
          <div className="profile-overview">
            <span className="person-avatar extra-large">
              {initials(user.name)}
            </span>
            <h2>{user.name}</h2>
            <Badge tone="purple">{roleName[user.role]}</Badge>
            <p>{user.email}</p>
            {user.role === "STUDENT" && <p>{studentClass(person?.id)?.name}</p>}
          </div>
          <div className="detail-grid profile-details">
            {Object.entries(person || {})
              .filter(
                ([k]) =>
                  ![
                    "id",
                    "user_id",
                    "name",
                    "created_at",
                    "updated_at",
                  ].includes(k),
              )
              .map(([k, v]) => (
                <div key={k}>
                  <span>{fieldName(k)}</span>
                  <strong>
                    {k === "date_of_birth"
                      ? prettyDate(v)
                      : v || "Not provided"}
                  </strong>
                </div>
              ))}
          </div>
          <p className="helper padded">
            Need to correct your details? Your institution administrator can
            help.
          </p>
        </Panel>
        <Panel
          title="Keep your account secure"
          subtitle="Choose a unique password you don’t use elsewhere."
        >
          <form className="padded" onSubmit={change}>
            {error && (
              <div role="alert" className="form-error">
                {error}
              </div>
            )}
            <label>
              Current password
              <input
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <label>
              New password
              <input
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={10}
                maxLength={72}
                required
              />
            </label>
            <p className="helper">
              Use at least 10 characters. A longer, unique passphrase works
              well.
            </p>
            <Button variant="primary" disabled={busy}>
              {busy ? "Updating password…" : "Update password"}
            </Button>
          </form>
        </Panel>
      </div>
    </>
  );
}
