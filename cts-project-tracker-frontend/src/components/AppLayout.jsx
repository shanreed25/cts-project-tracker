import { Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import NavBar from "./NavBar";
import SideNavBar from "./SideNavBar";
import "../styles/AppLayout.css";

export default function AppLayout() {
  const { isLoggedIn } = useAuth();

  return (
    <div className="app-layout">
      <NavBar />

      <div className="app-layout-body">
        {/* only logged in users see the sidebar */}
        {isLoggedIn && <SideNavBar />}

        <main
          className={
            isLoggedIn
              ? "app-layout-main app-layout-main-with-sidebar"
              : "app-layout-main"
          }
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
