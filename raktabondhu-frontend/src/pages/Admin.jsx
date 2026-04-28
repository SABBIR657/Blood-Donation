import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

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

function initials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default function Admin() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "superadmin";

  const [tab, setTab] = useState("users");

  const tabs = [
    ["users", "👥 Donors"],
    ["stats", "📊 Statistics"],
    ...(isSuperAdmin ? [["admins", "🛡️ Manage Admins"]] : []),
  ];

  return (
    <div className="dash-layout">
      <aside className="dash-sidebar">
        <div className="dash-sidebar-title">
          {isSuperAdmin ? "⚡ Superadmin" : "Admin Panel"}
        </div>
        {tabs.map(([id, label]) => (
          <button
            key={id}
            className={`sidebar-btn ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </aside>

      <main className="dash-main">
        {tab === "users" && <UsersTab isSuperAdmin={isSuperAdmin} />}
        {tab === "stats" && <StatsTab />}
        {tab === "admins" && isSuperAdmin && <AdminsTab />}
      </main>
    </div>
  );
}

/* ── DONORS TAB ── */
function UsersTab({ isSuperAdmin }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data);
    } catch {}
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const deleteUser = async (id, name, role) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      const endpoint =
        role === "admin" ? `/admin/admins/${id}` : `/admin/users/${id}`;
      await api.delete(endpoint);
      load();
    } catch (err) {
      alert(err.response?.data?.msg || "Delete failed");
    }
  };

  const verifyUser = async (id) => {
    await api.put(`/admin/verify/${id}`);
    load();
  };

  return (
    <>
      <div className="dash-header">
        <h2>Manage Donors</h2>
        <p>
          {users.filter((u) => u.role === "donor").length} registered donors
        </p>
      </div>
      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Donor</th>
                <th>Blood</th>
                <th>District</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      {u.profilePhoto ? (
                        <img
                          src={u.profilePhoto}
                          alt={u.name}
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: "50%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: "50%",
                            background: "var(--red-light)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12,
                            fontWeight: 600,
                            color: "var(--red)",
                          }}
                        >
                          {initials(u.name)}
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 500 }}>{u.name}</div>
                        <div
                          style={{ fontSize: 12, color: "var(--ink-light)" }}
                        >
                          {u.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        fontWeight: 700,
                        color: "var(--red)",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {u.bloodGroup}
                    </span>
                  </td>
                  <td>{u.address?.district}</td>
                  <td>{u.contactNumber}</td>
                  <td>
                    <span
                      className={`avail-badge ${u.isAvailable ? "yes" : "no"}`}
                    >
                      {u.isAvailable ? "Available" : "Unavailable"}
                    </span>
                    {u.isVerified && (
                      <div
                        style={{ fontSize: 11, color: "#1A7A40", marginTop: 2 }}
                      >
                        ✓ Verified
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      {!u.isVerified && u.role === "donor" && (
                        <button
                          className="icon-btn"
                          style={{ fontSize: 12 }}
                          onClick={() => verifyUser(u._id)}
                        >
                          ✓ Verify
                        </button>
                      )}
                      <button
                        className="icon-btn danger"
                        style={{ fontSize: 12 }}
                        onClick={() => deleteUser(u._id, u.name, u.role)}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ── STATS TAB ── */
function StatsTab() {
  const [stats, setStats] = useState({});
  useEffect(() => {
    api
      .get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, []);

  return (
    <>
      <div className="dash-header">
        <h2>Statistics</h2>
        <p>Platform overview</p>
      </div>
      <div
        className="metrics-row"
        style={{ gridTemplateColumns: "repeat(4,1fr)" }}
      >
        <div className="metric-card">
          <div className="metric-num">{stats.total ?? "—"}</div>
          <div className="metric-label">Total Donors</div>
        </div>
        <div className="metric-card">
          <div className="metric-num">{stats.available ?? "—"}</div>
          <div className="metric-label">Available</div>
        </div>
        <div className="metric-card">
          <div className="metric-num">{stats.verified ?? "—"}</div>
          <div className="metric-label">Verified</div>
        </div>
        <div className="metric-card">
          <div className="metric-num">{stats.admins ?? "—"}</div>
          <div className="metric-label">Admins</div>
        </div>
      </div>
      <div className="profile-card">
        <div style={{ fontWeight: 600, marginBottom: "1rem" }}>
          Donors by Blood Group
        </div>
        {(stats.byBloodGroup || [])
          .sort((a, b) => b.count - a.count)
          .map((g) => (
            <div
              key={g._id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  width: 40,
                  fontWeight: 700,
                  color: "var(--red)",
                  fontFamily: "var(--font-display)",
                }}
              >
                {g._id}
              </div>
              <div
                style={{
                  flex: 1,
                  background: "var(--cream)",
                  borderRadius: 4,
                  height: 20,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${(g.count / (stats.total || 1)) * 100}%`,
                    background: "var(--red)",
                    height: "100%",
                    borderRadius: 4,
                  }}
                />
              </div>
              <div style={{ width: 30, textAlign: "right", fontSize: 14 }}>
                {g.count}
              </div>
            </div>
          ))}
      </div>
    </>
  );
}

/* ── MANAGE ADMINS TAB (superadmin only) ── */
function AdminsTab() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    contactNumber: "",
    district: "Dhaka",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/admins");
      setAdmins(data);
    } catch {}
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const createAdmin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      await api.post("/admin/admins", form);
      setSuccess(`✅ Admin "${form.name}" created successfully!`);
      setForm({
        name: "",
        email: "",
        password: "",
        contactNumber: "",
        district: "Dhaka",
      });
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to create admin");
    }
    setSubmitting(false);
  };

  const deleteAdmin = async (id, name) => {
    if (!window.confirm(`Remove admin "${name}"? They will lose admin access.`))
      return;
    try {
      await api.delete(`/admin/admins/${id}`);
      setSuccess(`Admin "${name}" removed.`);
      load();
    } catch (err) {
      setError(err.response?.data?.msg || "Delete failed");
    }
  };

  return (
    <>
      <div className="dash-header">
        <h2>🛡️ Manage Admins</h2>
        <p>Create and remove admin accounts — only you can do this</p>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      {/* Create Admin Button */}
      <div style={{ marginBottom: "1.5rem" }}>
        <button
          className="nav-btn primary"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setSuccess("");
          }}
        >
          {showForm ? "Cancel" : "+ Create New Admin"}
        </button>
      </div>

      {/* Create Admin Form */}
      {showForm && (
        <div
          className="profile-card"
          style={{ marginBottom: "1.5rem", maxWidth: 500 }}
        >
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: "1rem" }}>
            New Admin Details
          </div>
          <form onSubmit={createAdmin}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-input"
                  required
                  placeholder="Admin Name"
                  value={form.name}
                  onChange={set("name")}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Number</label>
                <input
                  className="form-input"
                  required
                  placeholder="01XXXXXXXXX"
                  value={form.contactNumber}
                  onChange={set("contactNumber")}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                required
                placeholder="admin@email.com"
                value={form.email}
                onChange={set("email")}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={set("password")}
                />
              </div>
              <div className="form-group">
                <label className="form-label">District</label>
                <select
                  className="form-select"
                  value={form.district}
                  onChange={set("district")}
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              className="form-btn"
              type="submit"
              disabled={submitting}
              style={{ marginTop: 0 }}
            >
              {submitting ? "Creating..." : "🛡️ Create Admin"}
            </button>
          </form>
        </div>
      )}

      {/* Admin List */}
      {loading ? (
        <div className="loading">Loading admins...</div>
      ) : admins.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🛡️</div>
          <div className="empty-text">No admins yet. Create one above.</div>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Contact</th>
                <th>District</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a._id}>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          background: "#EEF2FF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#4F46E5",
                        }}
                      >
                        {initials(a.name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{a.name}</div>
                        <div
                          style={{ fontSize: 12, color: "var(--ink-light)" }}
                        >
                          {a.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{a.contactNumber}</td>
                  <td>{a.address?.district}</td>
                  <td style={{ fontSize: 13, color: "var(--ink-light)" }}>
                    {new Date(a.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td>
                    <button
                      className="icon-btn danger"
                      style={{ fontSize: 12 }}
                      onClick={() => deleteAdmin(a._id, a.name)}
                    >
                      🗑 Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
