import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { BLOOD_GROUPS, DIVISIONS } from "../constants";

export default function Register({ setPage }) {
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    contactNumber: "",
    bloodGroup: "",
    division: "",
    district: "",
    upazila: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        contactNumber: form.contactNumber,
        bloodGroup: form.bloodGroup,
        address: {
          division: form.division,
          district: form.district,
          upazila: form.upazila,
        },
      });
      login(data.user, data.token);
      setPage("dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <div className="page-center">
      <div className="form-card form-card-wide">
        <div className="form-title">Join RaktaBondhu</div>
        <div className="form-subtitle">
          Register as a blood donor and save lives 🩸
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                placeholder="Rahim Uddin"
                required
                value={form.name}
                onChange={set("name")}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select
                className="form-select"
                required
                value={form.bloodGroup}
                onChange={set("bloodGroup")}
              >
                <option value="">Select group</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="rahim@email.com"
              required
              value={form.email}
              onChange={set("email")}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contact Number</label>
            <input
              className="form-input"
              placeholder="01XXXXXXXXX"
              required
              value={form.contactNumber}
              onChange={set("contactNumber")}
            />
          </div>

          {/* ── ADDRESS ── */}
          <div
            style={{
              background: "var(--cream)",
              borderRadius: 8,
              padding: "1rem",
              marginBottom: "1.25rem",
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink-mid)",
                marginBottom: "0.75rem",
              }}
            >
              📍 Your Address
            </div>
            <div className="form-group">
              <label className="form-label">Division</label>
              <select
                className="form-select"
                required
                value={form.division}
                onChange={set("division")}
              >
                <option value="">Select Division</option>
                {DIVISIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">District</label>
                <input
                  className="form-input"
                  placeholder="e.g. Comilla"
                  required
                  value={form.district}
                  onChange={set("district")}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Upazila</label>
                <input
                  className="form-input"
                  placeholder="e.g. Daudkandi"
                  required
                  value={form.upazila}
                  onChange={set("upazila")}
                />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Min. 6 characters"
                required
                value={form.password}
                onChange={set("password")}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Repeat password"
                required
                value={form.confirmPassword}
                onChange={set("confirmPassword")}
              />
            </div>
          </div>
          <button className="form-btn" type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create Account & Donate"}
          </button>
        </form>
        <div className="form-link">
          Already a donor? <a onClick={() => setPage("login")}>Sign in here</a>
        </div>
      </div>
    </div>
  );
}
