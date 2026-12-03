export function classroomLink(value) {
  if (!value) return "";
  try { const u = new URL(value); return u.protocol === "https:" && u.hostname === "classroom.google.com" && !u.username && !u.password && !u.port ? u.href : ""; } catch { return ""; }
}
