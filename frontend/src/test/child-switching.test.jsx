import React from "react";
import { it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkspaceProvider, useWorkspace } from "../workspace/WorkspaceContext";
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { id: 5, role: "PARENT" } }),
}));
const network = vi.hoisted(() => ({ failed: false }));
beforeEach(() => {
  network.failed = false;
});
vi.mock("../services/api", () => ({
  api: {},
  message: (e) => e.message,
  allRecords: async (name) => {
    if (network.failed) throw new Error("Temporarily offline");
    return (
      {
        students: [
          { id: 1, name: "First Child" },
          { id: 2, name: "Second Child" },
        ],
        classes: [
          { id: 10, name: "Grade 8" },
          { id: 20, name: "Grade 10" },
        ],
        enrolments: [
          { student_id: 1, class_id: 10 },
          { student_id: 2, class_id: 20 },
        ],
        attendance: [
          { id: 1, student_id: 1, status: "PRESENT" },
          { id: 2, student_id: 2, status: "ABSENT" },
        ],
        assignments: [
          { id: 1, class_id: 10, title: "First task" },
          { id: 2, class_id: 20, title: "Second task" },
        ],
      }[name] || []
    );
  },
}));
function Probe() {
  const w = useWorkspace();
  if (w.loading) return <div>Loading</div>;
  return (
    <>
      <label>
        Child
        <select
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
      <button onClick={w.refresh}>Refresh data</button>
      {w.error && <span role="status">{w.error}</span>}
      <span data-testid="attendance">
        {w
          .visible("attendance")
          .map((r) => r.status)
          .join(",")}
      </span>
      <span data-testid="task">
        {w
          .visible("assignments")
          .map((r) => r.title)
          .join(",")}
      </span>
    </>
  );
}
it("switches attendance and class assignments together for the selected linked child", async () => {
  render(
    <WorkspaceProvider>
      <Probe />
    </WorkspaceProvider>,
  );
  await waitFor(() =>
    expect(screen.getByTestId("attendance")).toHaveTextContent("PRESENT"),
  );
  expect(screen.getByTestId("task")).toHaveTextContent("First task");
  await userEvent.selectOptions(screen.getByLabelText("Child"), "2");
  expect(screen.getByTestId("attendance")).toHaveTextContent("ABSENT");
  expect(screen.getByTestId("task")).toHaveTextContent("Second task");
  expect(screen.getByTestId("task")).not.toHaveTextContent("First task");
});

it("keeps loaded child records available when a background refresh fails", async () => {
  render(
    <WorkspaceProvider>
      <Probe />
    </WorkspaceProvider>,
  );
  await waitFor(() =>
    expect(screen.getByTestId("attendance")).toHaveTextContent("PRESENT"),
  );
  network.failed = true;
  await userEvent.click(screen.getByText("Refresh data"));
  expect(await screen.findByRole("status")).toHaveTextContent(
    "Temporarily offline",
  );
  expect(screen.getByTestId("task")).toHaveTextContent("First task");
  expect(screen.queryByText("Loading")).not.toBeInTheDocument();
  network.failed = false;
  await userEvent.click(screen.getByText("Refresh data"));
  await waitFor(() =>
    expect(screen.queryByRole("status")).not.toBeInTheDocument(),
  );
  expect(screen.getByTestId("task")).toHaveTextContent("First task");
});
