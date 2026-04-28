import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Login({ setPage }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      login(data.user, data.token);
      setPage(data.user.role === "admin" ? "admin" : "dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Login failed");
    }
    setLoading(false);
  };

  return (
    <div className="page-center">
      <div className="form-card">
        <div className="form-title">Welcome back</div>
        <div className="form-subtitle">Sign in to your donor account</div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button className="form-btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="form-link">
          New donor? <a onClick={() => setPage("register")}>Register here</a>
        </div>
      </div>
    </div>
  );
}
