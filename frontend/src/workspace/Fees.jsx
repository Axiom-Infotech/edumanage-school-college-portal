import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  Wallet,
  CheckCircle2,
  Clock,
  Plus,
  Download,
  Receipt,
} from "lucide-react";
import { useWorkspace } from "./WorkspaceContext";
import {
  PageTitle,
  Panel,
  Badge,
  Empty,
  Button,
  Stat,
  Tabs,
  Modal,
} from "./UI";
import ResourceDialog from "./ResourceDialog";
import { prettyDate, csvExport } from "./model";
import { money } from "../utils/navigation";
import { api, message } from "../services/api";
export default function Fees() {
  const { user, visible, lookup, ownStudent, data } = useWorkspace();
  const [ledger, setLedger] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [hasLedger, setHasLedger] = useState(false),
    [attempt, setAttempt] = useState(0),
    [tab, setTab] = useState(
      useLocation().pathname.endsWith("fee_payments") ? "payments" : "overview",
    ),
    [edit, setEdit] = useState(null),
    [receipt, setReceipt] = useState(null);
  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    api
      .get("/fee-ledger")
      .then((r) => {
        if (live) {
          setLedger(r.data);
          setHasLedger(true);
        }
      })
      .catch((e) => live && setError(message(e)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [data, attempt]);
  const rows = ledger.filter(
    (r) => !ownStudent || r.student_id === ownStudent.id,
  );
  const total = rows.reduce((n, r) => n + Number(r.amount), 0),
    paid = rows.reduce((n, r) => n + Number(r.paid), 0);
  const payments = visible("fee_payments");
  return (
    <>
      <PageTitle
        kicker="CLEAR BALANCES. PEACE OF MIND."
        title={user.role === "ADMIN" ? "Fees & payments" : "Fees & receipts"}
        description="Know what’s assessed, what’s paid, and what’s still outstanding."
        action={
          user.role === "ADMIN" && (
            <>
              <Button onClick={() => setEdit({ module: "fee_structures" })}>
                <Plus size={18} />
                Create fee structure
              </Button>
              <Button
                variant="primary"
                onClick={() => setEdit({ module: "fee_payments" })}
              >
                <Plus size={18} />
                Record a payment
              </Button>
            </>
          )
        }
      />
      <div className="metrics-row three">
        <Stat
          icon={Wallet}
          label="Total assessed"
          value={hasLedger ? money(total) : "—"}
          note="Tuition and configured institution fees"
        />
        <Stat
          icon={CheckCircle2}
          label="Payments recorded"
          value={hasLedger ? money(paid) : "—"}
          note="Received and recorded by your institution"
          tone="green"
        />
        <Stat
          icon={Clock}
          label="Outstanding balance"
          value={hasLedger ? money(Math.max(0, total - paid)) : "—"}
          note={
            !hasLedger
              ? "Waiting for institution records"
              : total === paid
                ? "Everything is up to date"
                : "A clear view of what remains"
          }
          tone="orange"
        />
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          ["overview", "Fee balances"],
          ["payments", "Payment history"],
          ...(user.role === "ADMIN" ? [["structures", "Fee structures"]] : []),
        ]}
      />
      {error && (
        <div className="connection-notice" role="status">
          <p>
            {error}
            {hasLedger ? " Showing the last loaded balances." : ""}
          </p>
          <Button onClick={() => setAttempt((n) => n + 1)} disabled={loading}>
            Try again
          </Button>
        </div>
      )}
      {tab === "overview" ? (
        <Panel
          title="Fee breakdown"
          subtitle="Payment entries are recorded by the institution; online checkout is not enabled."
          action={
            <Button
              disabled={!hasLedger || loading}
              onClick={() =>
                csvExport(
                  "EduManage-fee-balances",
                  ["Student", "Fee", "Due date", "Assessed", "Paid", "Balance"],
                  rows.map((r) => [
                    r.student_name,
                    r.fee_name,
                    r.due_date,
                    r.amount,
                    r.paid,
                    r.balance,
                  ]),
                )
              }
            >
              <Download size={17} />
              Export
            </Button>
          }
        >
          {!hasLedger && loading ? (
            <div className="fee-loading" role="status">
              Loading fee balances…
            </div>
          ) : rows.length ? (
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    {user.role === "ADMIN" && <th>Student</th>}
                    <th>Fee</th>
                    <th>Due date</th>
                    <th>Assessed</th>
                    <th>Paid</th>
                    <th>Outstanding</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.student_id + "-" + r.fee_structure_id}>
                      {user.role === "ADMIN" && (
                        <td className="strong-text">{r.student_name}</td>
                      )}
                      <td>{r.fee_name}</td>
                      <td>{prettyDate(r.due_date)}</td>
                      <td>{money(r.amount)}</td>
                      <td>{money(r.paid)}</td>
                      <td className="strong-text">{money(r.balance)}</td>
                      <td>
                        <Badge
                          tone={Number(r.balance) === 0 ? "green" : "orange"}
                        >
                          {Number(r.balance) === 0
                            ? "Paid in full"
                            : Number(r.paid) > 0
                              ? "Partly paid"
                              : "Awaiting payment"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty
              title={
                error ? "Fee balances are unavailable" : "No fees assigned yet"
              }
              text={
                error
                  ? "Reconnect to see the current fee information."
                  : "Your institution’s fee details will appear here once configured."
              }
            />
          )}
        </Panel>
      ) : tab === "payments" ? (
        <Panel
          title="Payment history"
          subtitle="Every recorded payment, with a receipt you can review."
        >
          {payments.length ? (
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    {user.role === "ADMIN" && <th>Student</th>}
                    <th>Fee</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Reference</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td>{prettyDate(p.payment_date)}</td>
                      {user.role === "ADMIN" && (
                        <td>{lookup("students", p.student_id)?.name}</td>
                      )}
                      <td>
                        {lookup("fee_structures", p.fee_structure_id)?.name}
                      </td>
                      <td className="strong-text">{money(p.amount)}</td>
                      <td>{p.method.replaceAll("_", " ")}</td>
                      <td>{p.reference}</td>
                      <td>
                        <Button onClick={() => setReceipt(p)}>
                          <Receipt size={16} />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty
              title="No payments recorded yet"
              text="Payments will appear here after the institution records them."
            />
          )}
        </Panel>
      ) : (
        <div className="assignment-grid">
          {visible("fee_structures").map((f) => (
            <Panel
              key={f.id}
              title={f.name}
              subtitle={lookup("classes", f.class_id)?.name}
            >
              <div className="fee-structure">
                <strong>{money(f.amount)}</strong>
                <p>Due {prettyDate(f.due_date)}</p>
                <Button
                  onClick={() => setEdit({ module: "fee_structures", row: f })}
                >
                  Edit fee
                </Button>
              </div>
            </Panel>
          ))}
        </div>
      )}
      {edit && <ResourceDialog {...edit} onClose={() => setEdit(null)} />}
      {receipt && (
        <Modal
          title="Payment receipt"
          description={data.institutions?.[0]?.name}
          onClose={() => setReceipt(null)}
        >
          <div className="receipt-body">
            <Badge tone="green">Payment recorded</Badge>
            <h2>{money(receipt.amount)}</h2>
            <div className="detail-grid">
              {[
                ["Student", lookup("students", receipt.student_id)?.name],
                [
                  "Fee",
                  lookup("fee_structures", receipt.fee_structure_id)?.name,
                ],
                ["Date", prettyDate(receipt.payment_date)],
                ["Method", receipt.method.replaceAll("_", " ")],
                ["Reference", receipt.reference],
                [
                  "Receipt number",
                  "EDU-" + String(receipt.id).padStart(5, "0"),
                ],
              ].map(([k, v]) => (
                <div key={k}>
                  <span>{k}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
            <p className="helper">
              This receipt confirms a payment record entered by the institution.
            </p>
          </div>
          <footer>
            <Button onClick={() => setReceipt(null)}>Close</Button>
            <Button variant="primary" onClick={() => window.print()}>
              Print receipt
            </Button>
          </footer>
        </Modal>
      )}
    </>
  );
}
