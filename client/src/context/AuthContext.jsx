import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("jeevee_token");
    if (!token) { setLoading(false); return; }
    api("/auth/me").then(setUser).catch(() => localStorage.removeItem("jeevee_token")).finally(() => setLoading(false));
  }, []);
  async function login(email, password) {
    const data = await api("/auth/login", { method: "POST", body: { email, password } });
    localStorage.setItem("jeevee_token", data.token);
    setUser(data.user);
    return data.user;
  }
  async function register(values) {
    const data = await api("/auth/register", { method: "POST", body: values });
    localStorage.setItem("jeevee_token", data.token);
    setUser(data.user);
    return data.user;
  }
  function logout() { localStorage.removeItem("jeevee_token"); setUser(null); }
  return <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
