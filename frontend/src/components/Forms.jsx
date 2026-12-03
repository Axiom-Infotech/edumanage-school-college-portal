import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
export function AuthForm({ registerMode = false, onSubmit, busy = false, initialEmail = "" }) {
  const schema = registerMode
    ? loginSchema.extend({
        name: z.string().min(2, "Enter your full name"),
        password: z.string().min(10, "Use at least 10 characters").max(72),
      })
    : loginSchema;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: initialEmail, password: "", name: "" } });
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {registerMode && (
        <label>
          Full name
          <input autoComplete="name" {...register("name")} />
          {errors.name && <small role="alert">{errors.name.message}</small>}
        </label>
      )}
      <label>
        Email address
        <input
          type="email"
          autoComplete="email"
          placeholder="you@institution.edu"
          {...register("email")}
        />
        {errors.email && <small role="alert">{errors.email.message}</small>}
      </label>
      <label>
        Password
        <input
          type="password"
          autoComplete={registerMode ? "new-password" : "current-password"}
          {...register("password")}
        />
        {errors.password && (
          <small role="alert">{errors.password.message}</small>
        )}
      </label>
      <button className="btn primary wide" disabled={busy}>
        {busy
          ? "Please wait…"
          : registerMode
            ? "Request an account"
            : "Sign in to EduManage"}
      </button>
    </form>
  );
}
export function AttendanceStatus({ value, onChange }) {
  return (
    <select
      aria-label="Attendance status"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {["PRESENT", "ABSENT", "LATE", "EXCUSED"].map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
}
export function SubmissionForm({ onSubmit }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      z.object({
        content: z.string().trim().min(1, "Enter your answer").max(10000),
      }),
    ),
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>
        Your answer
        <textarea {...register("content")} />
      </label>
      {errors.content && <small role="alert">{errors.content.message}</small>}
      <button className="btn primary">Submit assignment</button>
    </form>
  );
}
