import React from "react";
import ReactDOM from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useParams,
} from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PublicPage, LoginPage } from "./pages/Public";
import Shell from "./workspace/Shell";
import Home from "./workspace/Home";
import Manage from "./workspace/Manage";
import Assignments from "./workspace/Assignments";
import Attendance from "./workspace/Attendance";
import Exams from "./workspace/Exams";
import Fees from "./workspace/Fees";
import Learning from "./workspace/Learning";
import Communications from "./workspace/Communications";
import Profile from "./workspace/Profile";
import { Empty, Loading } from "./workspace/UI";
import { menus } from "./utils/navigation";
import ErrorBoundary from "./workspace/ErrorBoundary";
import "./styles.css";
function Protected() {
  const { user, loading, sessionError, retrySession, logout } = useAuth();
  if (loading) return <Loading />;
  if (!user && sessionError)
    return (
      <main className="loading-state session-recovery" role="status">
        <h1>Let’s reconnect your campus</h1>
        <p>{sessionError}</p>
        <div className="actions">
          <button className="button primary" onClick={retrySession}>
            Try again
          </button>
          <button className="button" onClick={logout}>
            Use another account
          </button>
        </div>
      </main>
    );
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
function Permission({ module, children }) {
  const { user } = useAuth();
  return menus[user.role]?.includes(module) ? (
    children
  ) : (
    <Empty
      title="This page is for another portal"
      text="Use the workspace menu to find the information available to your account."
    />
  );
}
function ResourcePage() {
  const { module } = useParams();
  return (
    <Permission module={module}>
      <Manage key={module} />
    </Permission>
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <HelmetProvider>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<PublicPage />} />
              {["about", "features", "contact"].map((page) => (
                <Route
                  key={page}
                  path={"/" + page}
                  element={<PublicPage page={page} />}
                />
              ))}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<LoginPage registerMode />} />
              <Route element={<Protected />}>
                <Route path="/app" element={<Shell />}>
                  <Route index element={<Home />} />
                  <Route
                    path="reports"
                    element={
                      <Permission module="reports">
                        <Home reports />
                      </Permission>
                    }
                  />
                  <Route path="profile" element={<Profile />} />
                  {["assignments", "assignment_submissions"].map((p) => (
                    <Route
                      key={p}
                      path={p}
                      element={
                        <Permission module={p}>
                          <Assignments key={p} />
                        </Permission>
                      }
                    />
                  ))}
                  {["attendance", "attendance-sheet"].map((p) => (
                    <Route
                      key={p}
                      path={p}
                      element={
                        <Permission module={p}>
                          <Attendance key={p} />
                        </Permission>
                      }
                    />
                  ))}
                  {["examinations", "examination_results"].map((p) => (
                    <Route
                      key={p}
                      path={p}
                      element={
                        <Permission module={p}>
                          <Exams key={p} />
                        </Permission>
                      }
                    />
                  ))}
                  {["fee_structures", "fee_payments"].map((p) => (
                    <Route
                      key={p}
                      path={p}
                      element={
                        <Permission module={p}>
                          <Fees key={p} />
                        </Permission>
                      }
                    />
                  ))}
                  {["classes", "subjects"].map((p) => (
                    <Route
                      key={p}
                      path={p}
                      element={
                        <Permission module={p}>
                          {p === "classes" ? (
                            <Learning />
                          ) : (
                            <Manage resource="subjects" />
                          )}
                        </Permission>
                      }
                    />
                  ))}
                  {["announcements", "notifications"].map((p) => (
                    <Route
                      key={p}
                      path={p}
                      element={
                        <Permission module={p}>
                          <Communications key={p} />
                        </Permission>
                      }
                    />
                  ))}
                  <Route path=":module" element={<ResourcePage />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster
              position="top-right"
              toastOptions={{
                style: { fontSize: 15, borderRadius: 12, padding: 16 },
              }}
            />
          </AuthProvider>
        </BrowserRouter>
      </HelmetProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
