import { Link, useNavigate } from "react-router-dom";
import api from "../api";

const Navbar = ({ user, setUser, theme, toggleTheme }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post("/auth/logout"); // backend clears the cookie
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <span className="navbar-logo">📄</span>
        Resume<span className="navbar-brand-accent">AI</span>
      </Link>

      <div className="navbar-right">
        {/* Theme toggle — a sliding switch between sun and moon */}
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        >
          <span className="theme-toggle-icon">{theme === "light" ? "🌙" : "☀️"}</span>
        </button>

        {user && (
          <>
            <span className="navbar-greeting">Hi, {user.name.split(" ")[0]}</span>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
