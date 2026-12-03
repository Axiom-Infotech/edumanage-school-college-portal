import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import Assignments from "../workspace/Assignments";
import ResourceDialog from "../workspace/ResourceDialog";
import PersonOnboarding from "../workspace/PersonOnboarding";
const state = vi.hoisted(() => ({
  workspace: null,
  post: vi.fn(),
  put: vi.fn(),
}));
vi.mock("../workspace/WorkspaceContext", () => ({
  useWorkspace: () => state.workspace,
}));
vi.mock("../services/api", () => ({
  api: { post: state.post, put: state.put },
  message: (e) => e.response?.data?.message || e.message,
}));
vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));
const assignment = {
  id: 7,
  title: "Explore fractions",
  description: "Show your reasoning.",
  class_id: 1,
  subject_id: 1,
  teacher_id: 1,
  due_date: "2099-12-31",
  max_marks: 20,
};
function setup(role = "STUDENT") {
  const data = {
    students: [{ id: 3, name: "Test Learner", user_id: 33 }],
    teachers: [{ id: 1, name: "Test Teacher", user_id: 11 }],
    classes: [{ id: 1, name: "Grade 8", academic_year_id: 1 }],
    sections: [{ id: 1, class_id: 1, name: "A" }],
    subjects: [{ id: 1, class_id: 1, teacher_id: 1, name: "Mathematics" }],
    assignments: [assignment],
    assignment_submissions: [],
    enrolments: [{ id: 1, class_id: 1, student_id: 3 }],
    parents: [],
  };
  state.workspace = {
    user: { id: role === "TEACHER" ? 11 : 33, role },
    data,
    visible: (m) => data[m] || [],
    lookup: (m, id) => data[m]?.find((r) => String(r.id) === String(id)),
    nameOf: (m, id) =>
      data[m]?.find((r) => String(r.id) === String(id))?.name || "Item",
    ownStudent: { id: 3, name: "Test Learner" },
    refresh: vi.fn(),
  };
}
beforeEach(() => {
  state.post.mockReset();
  state.put.mockReset();
  setup();
});
describe("Assignment journeys", () => {
  it("opens the chosen assignment and submits for the signed-in learner", async () => {
    state.post.mockResolvedValue({ data: { id: 1 } });
    render(
      <HelmetProvider>
        <MemoryRouter>
          <Assignments />
        </MemoryRouter>
      </HelmetProvider>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Start assignment" }),
    );
    await userEvent.type(
      screen.getByLabelText("Your answer"),
      "I split the total into equal groups.",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Submit my work" }),
    );
    await waitFor(() =>
      expect(state.post).toHaveBeenCalledWith(
        "/records/assignment_submissions",
        expect.objectContaining({
          assignment_id: 7,
          student_id: 3,
          content: "I split the total into equal groups.",
        }),
      ),
    );
    expect(state.post.mock.calls[0][1]).not.toHaveProperty("marks");
  });
  it("keeps an answer available when the server rejects a submission", async () => {
    state.post.mockRejectedValue({
      response: { data: { message: "Submission deadline has passed" } },
    });
    render(
      <HelmetProvider>
        <MemoryRouter>
          <Assignments />
        </MemoryRouter>
      </HelmetProvider>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Start assignment" }),
    );
    await userEvent.type(
      screen.getByLabelText("Your answer"),
      "My saved draft",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Submit my work" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Submission deadline has passed",
    );
    expect(screen.getByLabelText("Your answer")).toHaveValue("My saved draft");
  });
  it("parents can read work without a submission action", () => {
    setup("PARENT");
    render(
      <HelmetProvider>
        <MemoryRouter>
          <Assignments />
        </MemoryRouter>
      </HelmetProvider>,
    );
    expect(
      screen.queryByRole("button", { name: "Start assignment" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "View details" }),
    ).toBeInTheDocument();
  });
  it("teachers evaluate marks and feedback while preserving the submitted answer", async () => {
    setup("TEACHER");
    const row = {
      id: 9,
      assignment_id: 7,
      student_id: 3,
      content: "Original student answer",
      marks: null,
      feedback: null,
    };
    state.put.mockResolvedValue({ data: {} });
    render(
      <ResourceDialog
        module="assignment_submissions"
        row={row}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText("Original student answer")).toBeInTheDocument();
    expect(screen.queryByLabelText("Content *")).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Marks"), "18");
    await userEvent.type(screen.getByLabelText("Feedback"), "Well reasoned.");
    await userEvent.click(
      screen.getByRole("button", { name: "Save feedback" }),
    );
    await waitFor(() =>
      expect(state.put).toHaveBeenCalledWith(
        "/records/assignment_submissions/9",
        expect.objectContaining({
          content: "Original student answer",
          student_id: 3,
          assignment_id: 7,
          marks: "18",
          feedback: "Well reasoned.",
        }),
      ),
    );
  });
});
it("reads native date input values when saving an assignment", async () => {
  setup("TEACHER");
  state.post.mockResolvedValue({ data: { id: 88 } });
  render(<ResourceDialog module="assignments" onClose={vi.fn()} />);
  await userEvent.type(screen.getByLabelText("Title *"), "A date-aware task");
  await userEvent.type(
    screen.getByLabelText("Description *"),
    "Explain your answer",
  );
  await userEvent.selectOptions(screen.getByLabelText("Class *"), "1");
  await userEvent.selectOptions(screen.getByLabelText("Subject *"), "1");
  await userEvent.type(screen.getByLabelText("Maximum marks *"), "20");
  const date = screen.getByLabelText("Due date *");
  date.value = "2099-12-31";
  await userEvent.click(screen.getByRole("button", { name: "Create assignment" }));
  await waitFor(() =>
    expect(state.post).toHaveBeenCalledWith(
      "/records/assignments",
      expect.objectContaining({ due_date: "2099-12-31", teacher_id: 1 }),
    ),
  );
});
describe("Guided onboarding", () => {
  async function complete() {
    for (const [label, value] of [
      ["Full name *", "New Learner"],
      ["Email address *", "learner@example.edu"],
      ["Initial password *", "UniqueTestPassword123"],
      ["Admission number *", "NEW-001"],
      ["Date of birth *", "2011-02-03"],
      ["Roll number *", "11"],
    ]) {
      const el = screen.getByLabelText(label);
      if (label === "Date of birth *") await userEvent.type(el, value);
      else await userEvent.type(el, value);
    }
    await userEvent.selectOptions(screen.getByLabelText("Class *"), "1");
    await userEvent.selectOptions(screen.getByLabelText("Section *"), "1");
  }
  it("links an existing access request without creating a duplicate login or replacing its password", async () => {
    setup("ADMIN");
    state.workspace.data.users = [{ id: 99, name: "New Learner", email: "learner@example.edu", role: "STUDENT", enabled: false }];
    state.post.mockResolvedValue({ data: { id: 55 } });
    state.put.mockResolvedValue({ data: {} });
    render(<PersonOnboarding module="students" onClose={vi.fn()} />);
    for (const [label, value] of [["Full name *","New Learner"],["Email address *","learner@example.edu"],["Admission number *","REQ-001"],["Date of birth *","2011-02-03"],["Roll number *","11"]]) await userEvent.type(screen.getByLabelText(label),value);
    expect(screen.getByRole("status")).toHaveTextContent("Existing access request found");
    await userEvent.selectOptions(screen.getByLabelText("Class *"),"1");
    await userEvent.selectOptions(screen.getByLabelText("Section *"),"1");
    await userEvent.click(screen.getByRole("button",{name:"Create student"}));
    await waitFor(()=>expect(state.put).toHaveBeenCalledWith("/users/99",expect.objectContaining({enabled:true,password:null})));
    expect(state.post.mock.calls.map(c=>c[0])).toEqual(["/records/students","/records/enrolments"]);
    expect(state.post.mock.calls[0][1].user_id).toBe(99);
  });
  it("creates a disabled login, profile and enrolment before activating the account", async () => {
    setup("ADMIN");
    state.post.mockImplementation(async (path) => ({
      data:
        path === "/users"
          ? { id: 99, name: "New Learner", email: "learner@example.edu" }
          : path === "/records/students"
            ? { id: 55 }
            : { id: 56 },
    }));
    state.put.mockResolvedValue({ data: {} });
    render(<PersonOnboarding module="students" onClose={vi.fn()} />);
    await complete();
    await userEvent.click(
      screen.getByRole("button", { name: "Create student" }),
    );
    await waitFor(() =>
      expect(state.put).toHaveBeenCalledWith(
        "/users/99",
        expect.objectContaining({
          role: "STUDENT",
          enabled: true,
          password: null,
        }),
      ),
    );
    expect(state.post.mock.calls.map((x) => x[0])).toEqual([
      "/users",
      "/records/students",
      "/records/enrolments",
    ]);
    expect(state.post.mock.calls[0][1].enabled).toBe(false);
    expect(state.post.mock.calls[2][1]).toMatchObject({
      student_id: 55,
      class_id: 1,
      section_id: 1,
      academic_year_id: 1,
    });
  });
  it("does not create a duplicate login when a later profile step is retried", async () => {
    setup("ADMIN");
    let failed = false;
    state.post.mockImplementation(async (path) => {
      if (path === "/users")
        return {
          data: { id: 99, name: "New Learner", email: "learner@example.edu" },
        };
      if (path === "/records/students" && !failed) {
        failed = true;
        throw new Error("Admission number already exists");
      }
      return { data: { id: 55 } };
    });
    state.put.mockResolvedValue({ data: {} });
    render(<PersonOnboarding module="students" onClose={vi.fn()} />);
    await complete();
    await userEvent.click(
      screen.getByRole("button", { name: "Create student" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "remains disabled",
    );
    await userEvent.clear(screen.getByLabelText("Admission number *"));
    await userEvent.type(
      screen.getByLabelText("Admission number *"),
      "NEW-002",
    );
    await userEvent.click(screen.getByRole("button", { name: "Finish setup" }));
    await waitFor(() => expect(state.put).toHaveBeenCalled());
    expect(state.post.mock.calls.filter((x) => x[0] === "/users")).toHaveLength(
      1,
    );
  });
});
