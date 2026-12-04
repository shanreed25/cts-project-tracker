import { Routes, Route, Navigate } from "react-router";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProjectDetailsPage from "./pages/ProjectDetailsPage";
import NavBar from "./components/NavBar";
import { useState, useEffect } from "react";
import { isTokenExpired } from "./utils/token";

function App() {
  /*
  user is null when nothing is saved because 
  JSON.parse(null) returns null
  */
  // the function inside useState runs once, on the first render
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");

    // expired or missing token: clear the old session and start logged out
    if (isTokenExpired(token)) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }

    // token still good: use the saved user, same as before
    return JSON.parse(localStorage.getItem("user"));
  });

  const isLoggedIn = user !== null;

  // listen for the event apiRequest sends on a 401
  useEffect(() => {
    // logout clears localStorage and sets user to null
    window.addEventListener("session-expired", logout);

    // cleanup: remove the listener when App unmounts
    // (and in StrictMode's double mount, so it isn't added twice)
    return () => window.removeEventListener("session-expired", logout);
  }, []);

  //user redirected to /login because isLoggedIn becomes null
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  return (
    <>
      <Routes>
        <Route
          element={
            <NavBar user={user} isLoggedIn={isLoggedIn} logout={logout} />
          }
        >
          <Route
            path="/"
            element={
              isLoggedIn ? <HomePage user={user} /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/login"
            element={
              !isLoggedIn ? (
                <LoginPage setUser={setUser} />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/register"
            element={
              !isLoggedIn ? (
                <RegisterPage setUser={setUser} />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/admin"
            element={
              user?.role === "admin" ? (
                <AdminPage currentUser={user} />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/projects/:id"
            element={
              isLoggedIn ? <ProjectDetailsPage /> : <Navigate to="/login" />
            }
          />
          <Route
            path="*"
            element={isLoggedIn ? <NotFoundPage /> : <Navigate to="/login" />}
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;
