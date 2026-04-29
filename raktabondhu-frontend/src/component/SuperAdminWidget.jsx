import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function SuperAdminWidget({ setPage }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user?.role === "superadmin") {
      api
        .get("/admin/stats")
        .then((r) => setStats(r.data))
        .catch(() => {});
    }
  }, [user]);

  if (user?.role !== "superadmin") return null;

  return (
    <div className="sa-widget">
      {/* Floating bubble */}
      <button
        className="sa-bubble"
        onClick={() => setOpen((o) => !o)}
        title="Superadmin Panel"
      >
        ⚡
      </button>

      {/* Expanded card */}
      {open && (
        <div className="sa-card">
          <div className="sa-card-header">
            <div className="sa-avatar">⚡</div>
            <div>
              <div className="sa-name">{user.name}</div>
              <div className="sa-role">Superadmin</div>
            </div>
            <button className="sa-close" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>

          {stats && (
            <div className="sa-stats">
              <div className="sa-stat">
                <span>{stats.total ?? 0}</span>
                <small>Donors</small>
              </div>
              <div className="sa-stat">
                <span>{stats.available ?? 0}</span>
                <small>Available</small>
              </div>
              <div className="sa-stat">
                <span>{stats.admins ?? 0}</span>
                <small>Admins</small>
              </div>
            </div>
          )}

          <div className="sa-actions">
            <button
              className="sa-action-btn"
              onClick={() => {
                setPage("admin");
                setOpen(false);
              }}
            >
              🛡️ Admin Panel
            </button>
            <button
              className="sa-action-btn"
              onClick={() => {
                setPage("dashboard");
                setOpen(false);
              }}
            >
              👤 My Profile
            </button>
          </div>

          <div className="sa-footer">🟢 System running normally</div>
        </div>
      )}
    </div>
  );
}
