import { useAuth } from "../context/AuthContext";

export default function Navbar({ setPage }) {
  const { user, logout } = useAuth();
  return (
    <nav className="nav">
      <div className="nav-logo" onClick={() => setPage("home")}>
        🩸 <span>Rakta</span>Bondhu
      </div>
      <div className="nav-links">
        <button className="nav-btn" onClick={() => setPage("home")}>
          Donors
        </button>
        <button className="nav-btn" onClick={() => setPage("requests")}>
          🆘 Requests
        </button>
        {user ? (
          <>
            <button
              className="nav-btn"
              onClick={() =>
                setPage(
                  ["admin", "superadmin"].includes(user.role)
                    ? "admin"
                    : "dashboard",
                )
              }
            >
              {user.role === "admin" ? "⚙️ Admin" : "Dashboard"}
            </button>
            <button className="nav-btn outline" onClick={logout}>
              Sign Out
            </button>
          </>
        ) : (
          <>
            <button
              className="nav-btn outline"
              onClick={() => setPage("login")}
            >
              Login
            </button>
            <button
              className="nav-btn primary"
              onClick={() => setPage("register")}
            >
              Donate Blood
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
