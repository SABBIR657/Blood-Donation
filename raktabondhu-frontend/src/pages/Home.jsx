import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import DonorCard from "../component/DonorCard";
import { BLOOD_GROUPS, DIVISIONS } from "../constants";

export default function Home({ setPage }) {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bloodGroup, setBloodGroup] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    verified: 0,
    byDivision: [],
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (division) params.set("division", division);
      if (district) params.set("district", district);
      if (upazila) params.set("upazila", upazila);
      const { data } = await api.get(`/donors?${params}`);
      setDonors(data);
    } catch {
      setDonors([]);
    }
    setLoading(false);
  }, [bloodGroup, division, district, upazila]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, []);

  const clearFilters = () => {
    setBloodGroup("");
    setDivision("");
    setDistrict("");
    setUpazila("");
  };
  const hasFilter = bloodGroup || division || district || upazila;

  return (
    <>
      {/* ── HERO ── */}
      <div className="hero">
        <div className="hero-drop">🩸</div>
        <h1>
          Save a life with a<br />
          <em>Drop of kindness</em>
        </h1>
        <p>
          Find blood donors across Bangladesh instantly. Every donation matters.
        </p>
        <div className="hero-actions">
          <button
            className="hero-btn primary"
            onClick={() => setPage("register")}
          >
            Become a Donor
          </button>
          <button
            className="hero-btn ghost"
            onClick={() => setPage("requests")}
          >
            🆘 Emergency Requests →
          </button>
        </div>
      </div>

      {/* ── LIVE DONOR COUNTER ── */}
      <div className="live-counter-bar">
        <span className="live-dot" />
        <strong>{stats.available ?? "..."}</strong>&nbsp;donors available right
        now across Bangladesh
      </div>

      {/* ── STATS BAR ── */}
      <div className="stats-bar">
        <div className="stat-item">
          <div className="stat-num">{stats.total ?? "—"}</div>
          <div className="stat-label">Registered Donors</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">{stats.available ?? "—"}</div>
          <div className="stat-label">Available Now</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">{stats.verified ?? "—"}</div>
          <div className="stat-label">Verified Donors</div>
        </div>
      </div>

      {/* ── DIVISION BREAKDOWN ── */}
      {stats.byDivision?.length > 0 && (
        <div className="division-strip">
          {stats.byDivision.map((d) => (
            <button
              key={d._id}
              className={`division-chip ${division === d._id ? "active" : ""}`}
              onClick={() =>
                setDivision((prev) => (prev === d._id ? "" : d._id))
              }
            >
              {d._id?.replace(" Division", "")}
              <span className="division-chip-count">{d.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── SEARCH FILTERS ── */}
      <div className="search-section">
        <form
          className="search-box"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <div className="search-row-top">
            <select
              className="search-select"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
            >
              <option value="">🩸 All Blood Groups</option>
              {BLOOD_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              className="search-select"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              <option value="">📍 All Divisions</option>
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="search-row-bottom">
            <input
              className="search-input"
              placeholder="District (e.g. Comilla)"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            />
            <input
              className="search-input"
              placeholder="Upazila (e.g. Daudkandi)"
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
            />
            <button className="search-btn" type="submit">
              Search
            </button>
            {hasFilter && (
              <button
                className="search-btn clear"
                type="button"
                onClick={clearFilters}
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ── DONOR GRID ── */}
      <div className="section">
        <div className="section-title">
          {loading
            ? "Searching..."
            : `${donors.length} Donor${donors.length !== 1 ? "s" : ""} Found`}
        </div>
        {loading ? (
          <div className="loading">🔍 Finding donors near you...</div>
        ) : donors.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">😔</div>
            <div className="empty-text">No donors found for this filter.</div>
            <button
              className="nav-btn primary"
              style={{ marginTop: "1rem" }}
              onClick={() => {
                clearFilters();
              }}
            >
              Clear Filters
            </button>
            <p
              style={{
                marginTop: "0.75rem",
                fontSize: 13,
                color: "var(--ink-light)",
              }}
            >
              Can't find a donor?{" "}
              <a
                href="#requests"
                style={{
                  color: "var(--red)",
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Post an emergency request →
              </a>
            </p>
          </div>
        ) : (
          <div className="donor-grid">
            {donors.map((d) => (
              <DonorCard key={d._id} donor={d} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
