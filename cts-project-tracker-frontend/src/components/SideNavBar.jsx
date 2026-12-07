import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import "../styles/SideNavBar.css";

export default function SideNavBar() {
  const { user } = useAuth();

  return (
    <aside className="side-nav-bar">
      <nav aria-label="Main Area">
        {/* 
            "end" makes "/" active only when the url 
             path is exactly "/" so it will not show
             on every page 
        */}
        <NavLink to="/" end className="side-nav-bar-link">
          Dashboard
        </NavLink>

        {user?.role === "admin" && (
          <>
            <p className="side-nav-bar-label">ADMIN</p>
            <NavLink to="/admin" className="side-nav-bar-link">
              User Management
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}