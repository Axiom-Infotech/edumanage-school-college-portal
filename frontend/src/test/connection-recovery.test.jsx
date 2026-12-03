import React from "react";
import { beforeEach, it, expect, vi } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider, useAuth } from "../context/AuthContext";
const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("../services/api", () => ({ api: mocks }));
function Session() {
  const a = useAuth();
  return (
    <>
      <span data-testid="session">
        {a.loading ? "Checking" : a.user?.name || "No user"}
      </span>
      {a.sessionError && <p role="status">{a.sessionError}</p>}
      <button onClick={a.retrySession}>Retry session</button>
      <button onClick={a.logout}>Sign out</button>
    </>
  );
}
beforeEach(() => {
  sessionStorage.clear();
  mocks.get.mockReset();
  mocks.post.mockReset();
});
it("retains a saved sign-in on network failure and recovers on retry", async () => {
  sessionStorage.setItem("edu-token", "test-token");
  mocks.get
    .mockRejectedValueOnce(new Error("Network error"))
    .mockResolvedValueOnce({
      data: { id: 1, name: "Test User", role: "ADMIN" },
    });
  render(
    <AuthProvider>
      <Session />
    </AuthProvider>,
  );
  expect(await screen.findByRole("status")).toHaveTextContent(
    "Your sign-in is still saved",
  );
  expect(sessionStorage.getItem("edu-token")).toBe("test-token");
  await userEvent.click(screen.getByText("Retry session"));
  await waitFor(() =>
    expect(screen.getByTestId("session")).toHaveTextContent("Test User"),
  );
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});
it("clears an explicitly invalid sign-in instead of treating it as a network outage", async () => {
  sessionStorage.setItem("edu-token", "expired-test-token");
  mocks.get.mockRejectedValue({ response: { status: 401 } });
  render(
    <AuthProvider>
      <Session />
    </AuthProvider>,
  );
  await waitFor(() =>
    expect(screen.getByTestId("session")).toHaveTextContent("No user"),
  );
  expect(sessionStorage.getItem("edu-token")).toBeNull();
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});
it("does not restore a user if a pending session check finishes after sign out", async () => {
  sessionStorage.setItem("edu-token", "test-token");
  let resolve;
  mocks.get.mockReturnValue(
    new Promise((r) => {
      resolve = r;
    }),
  );
  render(
    <AuthProvider>
      <Session />
    </AuthProvider>,
  );
  await userEvent.click(screen.getByText("Sign out"));
  await act(async () =>
    resolve({ data: { id: 1, name: "Late User", role: "ADMIN" } }),
  );
  expect(screen.getByTestId("session")).toHaveTextContent("No user");
  expect(sessionStorage.getItem("edu-token")).toBeNull();
});
