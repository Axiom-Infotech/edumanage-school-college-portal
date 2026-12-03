import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Plus, Bell, MessageSquare, CheckCheck } from "lucide-react";
import toast from "react-hot-toast";
import { useWorkspace } from "./WorkspaceContext";
import { PageTitle, Panel, Badge, Empty, Button, Tabs } from "./UI";
import ResourceDialog from "./ResourceDialog";
import { prettyDate } from "./model";
import { api, message } from "../services/api";
export default function Communications() {
  const { visible, user, refresh } = useWorkspace();
  const [tab, setTab] = useState(
      useLocation().pathname.endsWith("notifications")
        ? "notifications"
        : "announcements",
    ),
    [edit, setEdit] = useState(null);
  async function read(n) {
    try {
      await api.post(`/notifications/${n.id}/read`);
      refresh();
    } catch (e) {
      toast.error(message(e));
    }
  }
  const rows = visible(tab).slice().reverse();
  return (
    <>
      <PageTitle
        kicker="A WELL-CONNECTED CAMPUS"
        title="Your campus noticeboard"
        description="Updates, reminders and messages that keep everyone in the loop."
        action={
          user.role === "ADMIN" && (
            <Button variant="primary" onClick={() => setEdit({ module: tab })}>
              <Plus size={18} />
              {tab === "notifications"
                ? "Send a notification"
                : "Post an announcement"}
            </Button>
          )
        }
      />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          ["announcements", "Campus announcements"],
          ["notifications", "My notifications"],
        ]}
      />
      <div className="communication-list">
        {rows.map((r, i) => (
          <Panel key={r.id}>
            <article className="message-card">
              <span className={"action-icon tone-" + (i % 3)}>
                {tab === "notifications" ? (
                  <Bell size={25} />
                ) : (
                  <MessageSquare size={25} />
                )}
              </span>
              <div className="message-copy">
                <div className="message-meta">
                  <Badge
                    tone={
                      tab === "notifications" && r.status === "UNREAD"
                        ? "orange"
                        : "purple"
                    }
                  >
                    {tab === "notifications"
                      ? r.status === "UNREAD"
                        ? "Unread"
                        : "Read"
                      : r.audience === "ALL"
                        ? "Everyone"
                        : r.audience.toLowerCase() + " portal"}
                  </Badge>
                  <small>{prettyDate(r.created_at)}</small>
                </div>
                <h2>{r.title}</h2>
                <p>{r.content || r.message}</p>
                <div className="actions">
                  {user.role === "ADMIN" && tab === "notifications" && r.title.startsWith("Access request:") && (
                    <Link className="button primary" to={"/app/users" + (r.request_email ? "?search=" + encodeURIComponent(r.request_email) : "")}>
                      Review access request
                    </Link>
                  )}
                  {tab === "notifications" && r.status === "UNREAD" && (
                    <Button onClick={() => read(r)}>
                      <CheckCheck size={16} />
                      Mark as read
                    </Button>
                  )}
                  {user.role === "ADMIN" && (
                    <Button onClick={() => setEdit({ module: tab, row: r })}>
                      Edit message
                    </Button>
                  )}
                </div>
              </div>
            </article>
          </Panel>
        ))}
      </div>
      {!rows.length && (
        <Empty
          title="You’re up to date"
          text="New institution messages will appear here."
        />
      )}
      {edit && <ResourceDialog {...edit} onClose={() => setEdit(null)} />}
    </>
  );
}
