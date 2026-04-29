import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./component/Navbar";
import Footer from "./component/Footer";
import SuperAdminWidget from "./component/SuperAdminWidget";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Requests from "./pages/Request";
import Admin from "./pages/Admin";
import "./App.css";

function PageRouter({ page, setPage }) {
  const { user } = useAuth();
  if (page === "register") return <Register setPage={setPage} />;
  if (page === "login") return <Login setPage={setPage} />;
  if (page === "dashboard")
    return user ? <Dashboard /> : <Login setPage={setPage} />;
  if (page === "admin")
    return ["admin", "superadmin"].includes(user?.role) ? (
      <Admin />
    ) : (
      <Home setPage={setPage} />
    );
  if (page === "requests") return <Requests />;
  return <Home setPage={setPage} />;
}

export default function App() {
  const [page, setPage] = useState("home");
  return (
    <AuthProvider>
      <Navbar page={page} setPage={setPage} />
      <PageRouter page={page} setPage={setPage} />
      <SuperAdminWidget setPage={setPage} />
      <Footer />
    </AuthProvider>
  );
}
