import { Routes, Route, Navigate } from "react-router";
import AppLayout from "./components/AppLayout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProjectDetailsPage from "./pages/ProjectDetailsPage";
import RostersPage from "./pages/RostersPage";
import InstructorRostersPage from "./pages/InstructorRostersPage";
import TemplatesPage from "./pages/TemplatesPage";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user, isLoggedIn } = useAuth();

  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route
            path="/"
            element={isLoggedIn ? <HomePage /> : <Navigate to="/login" />}
          />

          <Route
            path="/login"
            element={!isLoggedIn ? <LoginPage /> : <Navigate to="/" />}
          />

          <Route
            path="/register"
            element={!isLoggedIn ? <RegisterPage /> : <Navigate to="/" />}
          />

           {/* instructors and admins both manage templates */}
          <Route
            path="/templates"
            element={
              user?.role === "instructor" || user?.role === "admin" ? (
                <TemplatesPage />
              ) : (
                <Navigate to="/" />
              )
            }
          />

          <Route
            path="/rosters"
            element={
              user?.role === "instructor" ? (
                <InstructorRostersPage />
              ) : (
                <Navigate to="/" />
              )
            }
          />

          <Route
            path="/admin/rosters"
            element={
              user?.role === "admin" ? <RostersPage /> : <Navigate to="/" />
            }
          />

          <Route
            path="/admin"
            element={
              user?.role === "admin" ? <AdminPage /> : <Navigate to="/" />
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
