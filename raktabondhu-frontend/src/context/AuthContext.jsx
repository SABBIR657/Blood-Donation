import { createContext, useContext, useState } from "react";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rb_user"));
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(
    () => localStorage.getItem("rb_token") || null,
  );

  const login = (u, t) => {
    setUser(u);
    setToken(t);
    localStorage.setItem("rb_user", JSON.stringify(u));
    localStorage.setItem("rb_token", t);
  };
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("rb_user");
    localStorage.removeItem("rb_token");
  };

  return (
    <AuthCtx.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}
