import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import NewProjectForm from "../components/NewProjectForm";
import "../styles/HomePage.css";

function HomePage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, token } = useAuth();

  useEffect(() => {
    async function getProjects() {
      try {
        const data = await apiRequest("/api/projects", { token });

        setProjects(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getProjects();
  }, [token]);

  /*
    after the backend saves a project
    add the new project to the end of the list
  */
  function handleProjectCreated(project) {
    setProjects((prev) => [...prev, project]);
  }

  if (loading) {
    return <p className="state-message">Loading projects...</p>;
  }

  if (error) {
    return (
      <p className="state-error" role="alert">
        {error}
      </p>
    );
  }

  return (
    <>
      <h1 className="home-title">Welcome, {user.username}</h1>

      <NewProjectForm onProjectCreated={handleProjectCreated} />

      <div className="home-heading-row">
        <h2 className="home-heading">My projects</h2>
      </div>

      {projects.length === 0 ? (
        <p className="state-message">You have no projects yet.</p>
      ) : (
        <ul className="project-grid">
          {projects.map((project) => (
            <li className="project-card" key={project._id}>
              <h3 className="project-card-name">
                <Link to={`/projects/${project._id}`}>{project.name}</Link>
              </h3>

              <p className="project-card-description">{project.description}</p>

              <Link
                className="project-card-link"
                to={`/projects/${project._id}`}
              >
                View tasks
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default HomePage;
