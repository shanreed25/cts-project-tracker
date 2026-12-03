import { Routes, Route, Navigate } from "react-router";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProjectDetailsPage from "./pages/ProjectDetailsPage";
import NavBar from "./components/NavBar";
import { useState } from "react";

function App() {
  /*
  user is null when nothing is saved because 
  JSON.parse(null) returns null
  */
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user")),
  );

  const isLoggedIn = user !== null;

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
