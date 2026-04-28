import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const DISTRICTS = [
  "Dhaka",
  "Chittagong",
  "Rajshahi",
  "Khulna",
  "Sylhet",
  "Barisal",
  "Rangpur",
  "Mymensingh",
  "Comilla",
  "Narayanganj",
  "Gazipur",
  "Tangail",
  "Bogura",
  "Jessore",
  "Dinajpur",
];

export default function Register({ setPage }) {
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    contactNumber: "",
    bloodGroup: "",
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
        address: { district: form.district, upazila: form.upazila },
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
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">District</label>
              <select
                className="form-select"
                required
                value={form.district}
                onChange={set("district")}
              >
                <option value="">Select district</option>
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Upazila (optional)</label>
              <input
                className="form-input"
                placeholder="Mirpur"
                value={form.upazila}
                onChange={set("upazila")}
              />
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
