import { NavLink, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import useTheme from "../hooks/useTheme";
import { MoonIcon, SunIcon } from "./Icons";
import "../styles/NavBar.css";

export default function NavBar() {
  const { user, isLoggedIn, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const newTheme = theme === "dark" ? "light" : "dark";
  return (
    <div>
      <header className="page-header">
        <div className="brand-header">
          {/* alt="" because the app name right next to it says the same thing */}
          <img src="/tracker-icon.png" alt="" width="40" height="40" />
          <span className="brand-name-header">
            <span className="brand-name-header-cts">CTS</span>{" "}
            <span className="brand-app-name-header">Project Tracker</span>
          </span>
        </div>

        <nav>
          {isLoggedIn ? (
            <>
              <NavLink to="/">Home</NavLink>
              {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>

        <div className="page-header-actions">
          {isLoggedIn && (
            <>
              <span className="page-header-username">{user.username}</span>
              <span className="role-badge">{user.role}</span>
            </>
          )}

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${newTheme} theme`}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>

          {isLoggedIn && (
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={logout}
              >
              Log out
            </button>
          )}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
