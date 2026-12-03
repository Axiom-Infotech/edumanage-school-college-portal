import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { api } from "../services/api";
const Context = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [sessionError, setSessionError] = useState("");
  const request = useRef(0);
  const logout = useCallback(() => {
    request.current++;
    sessionStorage.removeItem("edu-token");
    setUser(null);
    setSessionError("");
    setLoading(false);
  }, []);
  const retrySession = useCallback(async () => {
    const sequence = ++request.current;
    if (!sessionStorage.getItem("edu-token")) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setSessionError("");
    try {
      const { data } = await api.get("/auth/me");
      if (sequence === request.current) setUser(data);
    } catch (error) {
      if (sequence !== request.current) return;
      if ([401, 403].includes(error.response?.status)) logout();
      else
        setSessionError(
          "We couldn’t reach your campus server. Your sign-in is still saved. Please reconnect and try again.",
        );
    } finally {
      if (sequence === request.current) setLoading(false);
    }
  }, [logout]);
  useEffect(() => {
    retrySession();
    window.addEventListener("edu-logout", logout);
    return () => {
      request.current++;
      window.removeEventListener("edu-logout", logout);
    };
  }, [retrySession, logout]);
  async function login(values) {
    const sequence = ++request.current;
    const { data } = await api.post("/auth/login", values);
    if (sequence !== request.current) return;
    sessionStorage.setItem("edu-token", data.token);
    setUser(data.user);
    setSessionError("");
    setLoading(false);
  }
  return (
    <Context.Provider
      value={{ user, login, logout, loading, sessionError, retrySession }}
    >
      {children}
    </Context.Provider>
  );
}
export const useAuth = () => useContext(Context);
