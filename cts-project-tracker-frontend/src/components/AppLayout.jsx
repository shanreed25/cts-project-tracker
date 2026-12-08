import { Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import NavBar from "./NavBar";
import SideNavBar from "./SideNavBar";
import "../styles/AppLayout.css";
import { useEffect, useState } from "react";

export default function AppLayout() {
  const { isLoggedIn } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false); // for mobile hamnburger menu

  /*
    because isMenuOpen value stays after logout and 
    the menu would open on the next login without 
    clicking the menu
  */
  useEffect(() => {
    setIsMenuOpen(false);
  }, [isLoggedIn]);

  return (
    <div className="app-layout">
      <NavBar
        isMenuOpen={isMenuOpen}
        onMenuToggle={() => setIsMenuOpen((prev) => !prev)}
      />

      <div className="app-layout-body">
        {/* only logged in users see the sidebar */}
        {isLoggedIn && (
          <SideNavBar
            isOpen={isMenuOpen}
            onClose={() => setIsMenuOpen(false)}
          />
        )}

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
