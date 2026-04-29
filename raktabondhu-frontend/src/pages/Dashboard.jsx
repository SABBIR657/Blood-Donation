/* eslint-disable no-labels */
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { DIVISIONS } from "../constants";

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
function formatDate(d) {
  if (!d) return "Never donated";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Dashboard() {
  const { token } = useAuth();
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/donors/profile"), api.get("/donors/history")])
      .then(([p, h]) => {
        setProfile(p.data);
        setHistory(h.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading your dashboard...</div>;

  const days = profile?.availableFrom
    ? Math.max(
        0,
        Math.ceil((new Date(profile.availableFrom) - new Date()) / 86400000),
      )
    : 0;

  return (
    <div className="dash-layout">
      <aside className="dash-sidebar">
        <div className="dash-sidebar-title">Donor Panel</div>
        {[
          ["profile", "👤 My Profile"],
          ["photo", "📸 Profile Photo"],
          ["donate", "🩸 Log Donation"],
          ["update", "✏️ Update Info"],
          ["history", "📋 Donation History"],
        ].map(([id, label]) => (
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
        {tab === "profile" && (
          <>
            <div className="dash-header">
              <h2>My Profile</h2>
              <p>Your donor information and stats</p>
            </div>
            <div className="metrics-row">
              <div className="metric-card">
                <div className="metric-num">{profile?.donationCount ?? 0}</div>
                <div className="metric-label">Total Donations</div>
              </div>
              <div className="metric-card">
                <div className="metric-num">{profile?.bloodGroup}</div>
                <div className="metric-label">Blood Group</div>
              </div>
              <div className="metric-card">
                <div className="metric-num" style={{ fontSize: "1.3rem" }}>
                  {profile?.isAvailable ? "✓" : days > 0 ? `${days}d` : "✗"}
                </div>
                <div className="metric-label">
                  {profile?.isAvailable ? "Available" : "Unavailable"}
                </div>
              </div>
            </div>
            <div className="profile-card">
              <div className="profile-top">
                {profile?.profilePhoto ? (
                  <img
                    src={profile.profilePhoto}
                    alt="profile"
                    className="profile-avatar"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <div className="profile-avatar">
                    {initials(profile?.name)}
                  </div>
                )}
                <div>
                  <div className="profile-name">{profile?.name}</div>
                  <div className="profile-meta">
                    <span>{profile?.email}</span>
                    <span>•</span>
                    <span>{profile?.contactNumber}</span>
                    {profile?.isVerified && (
                      <span style={{ color: "#1A7A40" }}>✓ Verified</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="donor-info">
                <div className="donor-info-row">
                  <span className="donor-info-icon">📍</span>
                  <span>
                    {profile?.address?.upazila
                      ? `${profile.address.upazila}, `
                      : ""}
                    {profile?.address?.district}
                  </span>
                </div>
                <div className="donor-info-row">
                  <span className="donor-info-icon">🗓</span>
                  <span>
                    Last donation: {formatDate(profile?.lastDonationDate)}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "photo" && (
          <PhotoTab profile={profile} setProfile={setProfile} />
        )}
        {tab === "donate" && (
          <LogDonationTab
            onLogged={() => {
              window.location.reload();
            }}
          />
        )}
        {tab === "update" && profile && (
          <UpdateInfoTab profile={profile} setProfile={setProfile} />
        )}
        {tab === "history" && <HistoryTab history={history} />}
      </main>
    </div>
  );
}

/* ── PHOTO TAB ── */
function PhotoTab({ profile, setProfile }) {
  const [preview, setPreview] = useState(profile?.profilePhoto || null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return setError("Image must be under 5MB");
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError("");
  };

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    setMsg("");
    setError("");
    try {
      const formData = new FormData();
      formData.append("photo", file);
      const { data } = await api.post("/donors/upload-photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile((p) => ({ ...p, profilePhoto: data.profilePhoto }));
      setMsg("✅ Photo updated successfully!");
      setFile(null);
    } catch {
      setError("Upload failed. Please try again.");
    }
    setUploading(false);
  };

  return (
    <>
      <div className="dash-header">
        <h2>Profile Photo</h2>
        <p>Upload a photo so donors can recognise you</p>
      </div>
      <div style={{ maxWidth: 400 }}>
        {msg && <div className="success-msg">{msg}</div>}
        {error && <div className="error-msg">{error}</div>}
        <div className="profile-card" style={{ textAlign: "center" }}>
          {/* Preview */}
          <div style={{ marginBottom: "1.5rem" }}>
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid var(--red-light)",
                  margin: "0 auto",
                  display: "block",
                }}
              />
            ) : (
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  background: "var(--red-light)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto",
                  fontSize: "2.5rem",
                  color: "var(--red)",
                }}
              >
                📷
              </div>
            )}
          </div>

          {/* File picker */}
          <label
            style={{
              display: "inline-block",
              cursor: "pointer",
              background: "var(--cream)",
              border: "1.5px dashed var(--border-strong)",
              borderRadius: 8,
              padding: "12px 24px",
              fontSize: 14,
              color: "var(--ink-mid)",
              marginBottom: "1rem",
            }}
          >
            📁 Choose Photo
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              style={{ display: "none" }}
            />
          </label>

          <p
            style={{
              fontSize: 12,
              color: "var(--ink-light)",
              marginBottom: "1rem",
            }}
          >
            JPG, PNG or WebP · Max 5MB · Will be cropped to a circle
          </p>

          <button
            className="form-btn"
            onClick={upload}
            disabled={!file || uploading}
            style={{ marginTop: 0 }}
          >
            {uploading ? "Uploading..." : "Upload Photo"}
          </button>
        </div>
      </div>
    </>
  );
}

/* ── LOG DONATION TAB ── */
function LogDonationTab({ onLogged }) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [location, setLoc] = useState("");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setError("");
    try {
      await api.post("/donors/donate", { donationDate: date, location, notes });
      setMsg("🩸 Donation logged! You're a hero. Available again in 90 days.");
      setTimeout(onLogged, 2200);
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to log donation");
    }
    setLoading(false);
  };

  return (
    <>
      <div className="dash-header">
        <h2>Log a Donation</h2>
        <p>Record your blood donation</p>
      </div>
      <div style={{ maxWidth: 440 }}>
        {msg && <div className="success-msg">{msg}</div>}
        {error && <div className="error-msg">{error}</div>}
        <div className="profile-card">
          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Donation Date</label>
              <input
                className="form-input"
                type="date"
                required
                value={date}
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Hospital / Location</label>
              <input
                className="form-input"
                placeholder="Dhaka Medical College Hospital"
                value={location}
                onChange={(e) => setLoc(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Any notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <button className="form-btn" type="submit" disabled={loading}>
              {loading ? "Logging..." : "🩸 Log Donation"}
            </button>
          </form>
        </div>
        <p
          style={{
            fontSize: 13,
            color: "var(--ink-light)",
            marginTop: "0.75rem",
          }}
        >
          ℹ️ After logging, your status will be set to unavailable for 90 days
          automatically.
        </p>
      </div>
    </>
  );
}

/* ── UPDATE INFO TAB ── */
function UpdateInfoTab({ profile, setProfile }) {
  const [contact, setContact] = useState(profile.contactNumber || "");
  // const [district, setDistrict] = useState(profile.address?.district || "");
  // const [upazila, setUpazila] = useState(profile.address?.upazila || "");
  const [isAvailable, setIsAvailable] = useState(profile.isAvailable);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

const [division, setDivision] = useState(profile.address?.division || "");
const [district, setDistrict] = useState(profile.address?.district || "");
const [upazila,  setUpazila]  = useState(profile.address?.upazila  || "");



  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setError("");
    try {
      const { data } = await api.put("/donors/update", {
        contactNumber: contact,
        isAvailable,
        address: { division,district, upazila, details: profile.address?.details },
      });
      setProfile(data);
      setMsg("✅ Profile updated successfully!");
    } catch {
      setError("Update failed.");
    }
    setLoading(false);
  };

  return (
    <>
      <div className="dash-header">
        <h2>Update Info</h2>
        <p>Keep your contact details current</p>
      </div>
      <div style={{ maxWidth: 440 }}>
        {msg && <div className="success-msg">{msg}</div>}
        {error && <div className="error-msg">{error}</div>}
        <div className="profile-card">
          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input
                className="form-input"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Division</label>
                <select
                  className="form-select"
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                >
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
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Upazila</label>
                  <input
                    className="form-input"
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="form-group">
              <div className="toggle-row">
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    Available to Donate
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-light)" }}>
                    Toggle off if you're unavailable
                  </div>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
            <button className="form-btn" type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

/* ── HISTORY TAB ── */
function HistoryTab({ history }) {
  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  return (
    <>
      <div className="dash-header">
        <h2>Donation History</h2>
        <p>All your recorded donations</p>
      </div>
      {history.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">📋</div>
          <div className="empty-text">No donations logged yet.</div>
        </div>
      ) : (
        history.map((d, i) => (
          <div
            key={d._id}
            className="request-card"
            style={{ marginBottom: 10 }}
          >
            <div
              className="request-blood"
              style={{
                background: "var(--red-light)",
                color: "var(--red)",
                fontSize: 20,
              }}
            >
              🩸
            </div>
            <div className="request-body">
              <div className="request-name">Donation #{history.length - i}</div>
              <div className="request-detail">
                📅 {formatDate(d.donationDate)}
              </div>
              {d.location && (
                <div className="request-detail">📍 {d.location}</div>
              )}
              {d.notes && <div className="request-detail">📝 {d.notes}</div>}
            </div>
          </div>
        ))
      )}
    </>
  );
}
