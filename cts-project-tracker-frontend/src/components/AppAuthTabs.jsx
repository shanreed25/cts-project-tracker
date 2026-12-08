import { NavLink } from "react-router";

/* Used by the LoginPage and RegisterPage */
export default function AppAuthTabs() {
  return (
    <nav className="app-auth-tabs" aria-label="Account">
      {/*
      adds the class "active" to the link that has
      the path matches the URL
      the CSS styles that active class 
      */}
      <NavLink to="/login" className="app-auth-tab">
        Log in
      </NavLink>
      <NavLink to="/register" className="app-auth-tab">
        Register
      </NavLink>
    </nav>
  );
}
