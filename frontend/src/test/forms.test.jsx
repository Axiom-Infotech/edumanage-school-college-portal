import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AuthForm,
  AttendanceStatus,
  SubmissionForm,
} from "../components/Forms";
import { menus, canWrite } from "../utils/navigation";
describe("Authentication forms", () => {
  it("validates login email and password", async () => {
    const save = vi.fn();
    render(<AuthForm onSubmit={save} />);
    await userEvent.click(screen.getByRole("button"));
    expect(
      await screen.findByText("Enter a valid email address"),
    ).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });
  it("submits valid login", async () => {
    const save = vi.fn();
    render(<AuthForm onSubmit={save} />);
    await userEvent.type(
      screen.getByLabelText("Email address"),
      "student@example.edu",
    );
    await userEvent.type(screen.getByLabelText("Password"), "password");
    await userEvent.click(screen.getByRole("button"));
    expect(save.mock.calls[0][0]).toEqual({
      email: "student@example.edu",
      password: "password",
    });
  });
  it("validates registration name and password", async () => {
    render(<AuthForm registerMode onSubmit={vi.fn()} />);
    await userEvent.type(
      screen.getByLabelText("Email address"),
      "test@example.edu",
    );
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await userEvent.click(screen.getByRole("button"));
    expect(
      await screen.findByText("Use at least 10 characters"),
    ).toBeInTheDocument();
    expect(screen.getByText("Enter your full name")).toBeInTheDocument();
  });
  it("submits complete registration", async () => {
    const save = vi.fn();
    render(<AuthForm registerMode onSubmit={save} />);
    await userEvent.type(screen.getByLabelText("Full name"), "Aanya Sharma");
    await userEvent.type(
      screen.getByLabelText("Email address"),
      "test@example.edu",
    );
    await userEvent.type(screen.getByLabelText("Password"), "longpassword123");
    await userEvent.click(screen.getByRole("button"));
    expect(save.mock.calls[0][0].name).toBe("Aanya Sharma");
  });
});
describe("Role navigation", () => {
  it("parents cannot see administrator routes", () => {
    expect(menus.PARENT).not.toContain("users");
    expect(menus.PARENT).toContain("students");
    expect(canWrite("PARENT", "students")).toBe(false);
  });
  it("teachers can mark attendance but cannot manage fees", () => {
    expect(canWrite("TEACHER", "attendance")).toBe(true);
    expect(canWrite("TEACHER", "fee_payments")).toBe(false);
  });
  it("students can submit but cannot enter marks", () => {
    expect(canWrite("STUDENT", "assignment_submissions")).toBe(true);
    expect(canWrite("STUDENT", "examination_results")).toBe(false);
  });
});
it("attendance supports all four states", async () => {
  const change = vi.fn();
  render(<AttendanceStatus value="PRESENT" onChange={change} />);
  expect(screen.getAllByRole("option")).toHaveLength(4);
  await userEvent.selectOptions(screen.getByRole("combobox"), "ABSENT");
  expect(change).toHaveBeenCalledWith("ABSENT");
});
it("empty assignment submissions are rejected", async () => {
  const save = vi.fn();
  render(<SubmissionForm onSubmit={save} />);
  await userEvent.click(screen.getByRole("button"));
  expect(await screen.findByText("Enter your answer")).toBeInTheDocument();
  expect(save).not.toHaveBeenCalled();
});
it("assignment answer submits successfully", async () => {
  const save = vi.fn();
  render(<SubmissionForm onSubmit={save} />);
  await userEvent.type(
    screen.getByLabelText("Your answer"),
    "My completed response",
  );
  await userEvent.click(screen.getByRole("button"));
  expect(save.mock.calls[0][0]).toEqual({ content: "My completed response" });
});
