import { useAuth } from "../context/AuthContext";
import useTheme from "../hooks/useTheme";
import { MoonIcon, SunIcon, MenuIcon } from "./Icons";
import "../styles/NavBar.css";

export default function NavBar({ isMenuOpen, onMenuToggle }) {
  const { isLoggedIn, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const newTheme = theme === "dark" ? "light" : "dark";
  return (
    <header className="page-header">
      <div className="page-header-start">
        {isLoggedIn && (
          <button
            type="button"
            className="hamburger-menu-toggle"
            onClick={onMenuToggle}
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            aria-controls="side-nav-bar"
          >
            <MenuIcon />
          </button>
        )}

        <div className="brand-header">
          {/* alt="" because the app name right next to it says the same thing */}
          <img src="/tracker-icon.png" alt="" width="40" height="40" />
          <span className="brand-name-header">
            <span className="brand-name-header-cts">CTS</span>{" "}
            <span className="brand-app-name-header">Project Tracker</span>
          </span>
        </div>
      </div>

      <div className="page-header-actions">
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${newTheme} theme`}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>

        {isLoggedIn && (
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Log out
          </button>
        )}
      </div>
    </header>
  );
}
