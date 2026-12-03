import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 20000,
});
api.interceptors.request.use((c) => {
  const token = sessionStorage.getItem("edu-token");
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});
api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401 && !e.config.url.includes("/auth/login")) {
      sessionStorage.removeItem("edu-token");
      window.dispatchEvent(new Event("edu-logout"));
    }
    return Promise.reject(e);
  },
);
export const message = (e) =>
  e.response?.data?.message ||
  "Unable to connect. Please check the server and try again.";
export async function allRecords(module) {
  let items = [],
    page = 0,
    total = 1;
  while (items.length < total) {
    const { data } = await api.get(
      module === "users" ? "/users" : `/records/${module}`,
      { params: { page, size: 100 } },
    );
    items.push(...data.items);
    total = data.total;
    page++;
    if (!data.items.length) break;
  }
  return items;
}
