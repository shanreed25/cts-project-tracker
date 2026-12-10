import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch.js";
import { getPercent } from "../utils/progress.js";
import NewProjectForm from "../components/NewProjectForm";
import AssignedProjects from "../components/AssignedProjects";
import "../styles/HomePage.css";

function HomePage() {
  const {
    data: projects,
    setData: setProjects,
    loading,
    error,
  } = useFetch("/api/projects");

  // { [projectId]: { done, total } }, added after the projects load
  const [taskCounts, setTaskCounts] = useState({});

  const { user, token } = useAuth();

  /*
    runs after the projects load and when they change
    if it fails the cards just show "No tasks yet" with no bar
  */
  useEffect(() => {
    // stale-response guard
    let ignore = false;

    async function getCounts() {
      try {
        const taskLists = await Promise.all(
          projects.map((project) =>
            apiRequest(`/api/projects/${project._id}/tasks`, { token }),
          ),
        );

        const counts = {};
        projects.forEach((project, i) => {

          counts[project._id] = {
            done: taskLists[i].filter((task) => task.status === "Done").length,
            total: taskLists[i].length,
          };
        });

        if (!ignore) setTaskCounts(counts);
      } catch {
        // cards will just show without progress bars
      }
    }

    getCounts();

    return () => {
      ignore = true;
    };
  }, [projects, token]);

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
      {/* <h1 className="home-title">Welcome, {user.username}</h1> */}

      <NewProjectForm onProjectCreated={handleProjectCreated} />

      {/* only students get assigned copies (the route is student only) */}
      {user.role === "student" && <AssignedProjects />}

      <div className="home-heading-row">
        <h2 className="home-heading">My projects</h2>
      </div>

      {projects.length === 0 ? (
        <p className="state-message">You have no projects yet.</p>
      ) : (
        <ul className="project-grid">
          {projects.map((project) => {
            const counts = taskCounts[project._id];
            const hasTasks = counts && counts.total > 0;
            const percent = hasTasks
              ? getPercent(counts.done, counts.total)
              : 0;

            return (
              <li className="project-card" key={project._id}>
                <h3 className="project-card-name">
                  <Link to={`/projects/${project._id}`}>{project.name}</Link>
                </h3>

                <p className="project-card-description">
                  {project.description}
                </p>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Tasks done in ${project.name}`}
                >
                  <div
                    className="progress-fill"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <p className="details-progress-count">
                  {hasTasks
                    ? `${counts.done} of ${counts.total} tasks done`
                    : "No tasks yet"}
                </p>
                <Link
                  className="project-card-link"
                  to={`/projects/${project._id}`}
                >
                  View tasks
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default HomePage;
