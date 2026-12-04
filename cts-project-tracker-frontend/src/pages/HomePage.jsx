import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import NewProjectForm from "../components/NewProjectForm";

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
    return <p>Loading projects...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <>
      <h1>Welcome, {user.username}</h1>

      <NewProjectForm onProjectCreated={handleProjectCreated} />

      <h2>My projects</h2>
      {projects.length === 0 ? (
        <p>You have no projects yet.</p>
      ) : (
        <ul>
          {projects.map((project) => (
            <li key={project._id}>
              <Link to={`/projects/${project._id}`}>{project.name}</Link>
              <p>{project.description}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default HomePage;
