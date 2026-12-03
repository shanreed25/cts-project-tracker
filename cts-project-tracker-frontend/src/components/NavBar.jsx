import { NavLink, Outlet } from "react-router";

export default function NavBar({ user, isLoggedIn, logout }) {
  return (
    <div>
      <nav>
        <h1>CTS Project Tracker</h1>

        {isLoggedIn ? (
          <>
            <NavLink to="/">Home</NavLink>
            {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
            <span>
              {user.username} ({user.role})
            </span>
            {/* after logout, the route redirects to /login on their own */}
            <button type="button" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
