import { useState, useEffect } from "react";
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

function formatDate(d) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Requests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    requesterName: "",
    contactNumber: "",
    bloodGroup: "",
    hospital: "",
    district: "",
    message: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/requests");
      setRequests(data);
    } catch {
      setRequests([]);
    }
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/requests", form);
      setSuccess("✅ Request posted! Donors will contact you soon.");
      setShowForm(false);
      setForm({
        requesterName: "",
        contactNumber: "",
        bloodGroup: "",
        hospital: "",
        district: "",
        message: "",
      });
      load();
    } catch {}
  };

  const deleteReq = async (id) => {
    if (!window.confirm("Remove this request?")) return;
    await api.delete(`/requests/${id}`);
    load();
  };

  return (
    <div className="section" style={{ maxWidth: 760 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <div
            style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem" }}
          >
            🆘 Emergency Requests
          </div>
          <div style={{ fontSize: 14, color: "var(--ink-light)" }}>
            Active blood needs across Bangladesh
          </div>
        </div>
        <button
          className="nav-btn primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "+ Post Request"}
        </button>
      </div>

      {success && <div className="success-msg">{success}</div>}

      {showForm && (
        <div className="profile-card" style={{ marginBottom: "1.5rem" }}>
          <form onSubmit={submit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  className="form-input"
                  required
                  value={form.requesterName}
                  onChange={set("requesterName")}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact</label>
                <input
                  className="form-input"
                  required
                  value={form.contactNumber}
                  onChange={set("contactNumber")}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Blood Group Needed</label>
                <select
                  className="form-select"
                  required
                  value={form.bloodGroup}
                  onChange={set("bloodGroup")}
                >
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">District</label>
                <select
                  className="form-select"
                  required
                  value={form.district}
                  onChange={set("district")}
                >
                  <option value="">Select</option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Hospital Name</label>
              <input
                className="form-input"
                required
                placeholder="Dhaka Medical College"
                value={form.hospital}
                onChange={set("hospital")}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Message (optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Urgency details..."
                value={form.message}
                onChange={set("message")}
              />
            </div>
            <button className="form-btn" type="submit">
              🆘 Post Emergency Request
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading">Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">✅</div>
          <div className="empty-text">No active requests. All is well!</div>
        </div>
      ) : (
        requests.map((r) => (
          <div key={r._id} className="request-card">
            <div className="request-blood">{r.bloodGroup}</div>
            <div className="request-body">
              <div className="request-name">{r.requesterName}</div>
              <div className="request-detail">
                🏥 {r.hospital} • 📍 {r.district}
              </div>
              <div className="request-detail">📞 {r.contactNumber}</div>
              {r.message && (
                <div className="request-detail">💬 {r.message}</div>
              )}
              <div>
                <span className="request-tag">🆘 Urgent</span>
                <span className="request-tag">
                  📅 {formatDate(r.createdAt)}
                </span>
              </div>
            </div>
            {user?.role === "admin" && (
              <button
                className="icon-btn danger"
                onClick={() => deleteReq(r._id)}
              >
                🗑 Remove
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
