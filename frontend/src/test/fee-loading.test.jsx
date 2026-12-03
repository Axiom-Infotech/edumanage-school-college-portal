import React from "react";
import { it, expect, vi } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import Fees from "../workspace/Fees";
const mock = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("../services/api", () => ({ api: mock, message: (e) => e.message }));
const workspace = vi.hoisted(() => ({
  user: { id: 1, role: "STUDENT" },
  data: { institutions: [{ name: "Test campus" }] },
  ownStudent: { id: 5 },
  visible: () => [],
  lookup: () => ({ name: "Test fee" }),
}));
vi.mock("../workspace/WorkspaceContext", () => ({
  useWorkspace: () => workspace,
}));
it("shows a loading state instead of a misleading zero balance before fee data arrives", async () => {
  let resolve;
  mock.get.mockReturnValue(
    new Promise((r) => {
      resolve = r;
    }),
  );
  render(
    <HelmetProvider>
      <MemoryRouter>
        <Fees />
      </MemoryRouter>
    </HelmetProvider>,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Loading fee balances");
  expect(screen.queryByText("No fees assigned yet")).not.toBeInTheDocument();
  expect(screen.queryByText("₹0")).not.toBeInTheDocument();
  await act(async () =>
    resolve({
      data: [
        {
          student_id: 5,
          student_name: "Test learner",
          fee_structure_id: 1,
          fee_name: "Term tuition",
          due_date: "2099-12-01",
          amount: 15000,
          paid: 5000,
          balance: 10000,
        },
      ],
    }),
  );
  expect(
    await screen.findByRole("cell", { name: "Term tuition" }),
  ).toBeInTheDocument();
  expect(screen.queryByText("Loading fee balances…")).not.toBeInTheDocument();
});
