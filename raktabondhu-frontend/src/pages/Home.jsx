import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import DonorCard from "../component/DonorCard";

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

export default function Home({ setPage }) {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [stats, setStats] = useState({ total: 0, available: 0, verified: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district);
      const { data } = await api.get(`/donors?${params}`);
      setDonors(data);
    } catch {
      setDonors([]);
    }
    setLoading(false);
  }, [bloodGroup, district]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    api
      .get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* HERO */}
      <div className="hero">
        <div className="hero-drop">🩸</div>
        <h1>
          Save a life with a<br />
          <em>drop of kindness</em>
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
            Emergency Requests →
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="stats-bar">
        <div className="stat-item">
          <div className="stat-num">{stats.total || "—"}</div>
          <div className="stat-label">Registered Donors</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">{stats.available || "—"}</div>
          <div className="stat-label">Available Now</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">{stats.verified || "—"}</div>
          <div className="stat-label">Verified Donors</div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="search-section">
        <form
          className="search-row"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <select
            className="search-select"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
          >
            <option value="">All Blood Groups</option>
            {BLOOD_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            className="search-select"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          >
            <option value="">All Districts</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <button className="search-btn" type="submit">
            Find Donors
          </button>
          {(bloodGroup || district) && (
            <button
              className="search-btn clear"
              type="button"
              onClick={() => {
                setBloodGroup("");
                setDistrict("");
              }}
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* DONOR GRID */}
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
            <div className="empty-text">
              No donors found. Try a different filter.
            </div>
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
