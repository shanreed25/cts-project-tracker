import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import "../styles/SideNavBar.css";

export default function SideNavBar({ isOpen, onClose }) {
  const { user } = useAuth();

  return (
    <aside
      id="side-nav-bar"
      className={isOpen ? "side-nav-bar side-nav-bar-open" : "side-nav-bar"}
    >
      <nav aria-label="Main Area">
        {/*====================== For All Users ============================== */}
        <div className="side-nav-bar-user">
          <div className="side-nav-bar-user-row">
            <span className="side-nav-bar-username">{user?.username}</span>
          </div>
          <div className="side-nav-bar-user-row">
            <span className="side-nav-bar-role-badge">{user?.role}</span>
          </div>
        </div>
        {/* 
            "end" makes "/" active only when the url 
             path is exactly "/" so it will not show
             on every page 
        */}
        <NavLink to="/" end className="side-nav-bar-link" onClick={onClose}>
          Projects
        </NavLink>

        {/*====================== Admin Only ============================== */}
        {user?.role === "admin" && (
          <>
            <p className="side-nav-bar-label">ADMIN</p>
            <NavLink
              to="/admin"
              /*
               without "end" User Management
               would stay highlighted on /admin/rosters to
               because the path starts with /admin
              */
              end
              className="side-nav-bar-link"
              onClick={onClose}
            >
              User Management
            </NavLink>

            <NavLink
              to="/admin/rosters"
              className="side-nav-bar-link"
              onClick={onClose}
            >
              Rosters
            </NavLink>

            <NavLink
              to="/templates"
              className="side-nav-bar-link"
              onClick={onClose}
            >
              Templates
            </NavLink>
          </>
        )}

        {/*====================== Instructors Only ============================== */}
        {user?.role === "instructor" && (
          <>
            <p className="side-nav-bar-label">INSTRUCTOR</p>

            <NavLink
              to="/rosters"
              className="side-nav-bar-link"
              onClick={onClose}
            >
              Rosters
            </NavLink>

            <NavLink
              to="/templates"
              className="side-nav-bar-link"
              onClick={onClose}
            >
              Templates
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}
