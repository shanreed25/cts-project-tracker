import { Link } from "react-router";
import useFetch from "../hooks/useFetch.js";
import "../styles/HomePage.css"; // reuses home-heading, project-grid, project-card

/*
  "Assigned to me" section on a student's dashboard:
  the copies of templates assigned to the logged in student.
  it has its own loading and error, so a failed request here
  does not hide the student's own projects
*/
function AssignedProjects() {
  // GET /api/projects/assigned is student only, and each copy comes with roster: { _id, name }
  const { data: projects, loading, error } = useFetch("/api/projects/assigned");

  return (
    <section aria-labelledby="assigned-heading">
      <div className="home-heading-row">
        <h2 className="home-heading" id="assigned-heading">
          Assigned to me
        </h2>
      </div>

      {loading ? (
        <p className="state-message">Loading assigned projects...</p>
      ) : error ? (
        <p className="state-error" role="alert">
          {error}
        </p>
      ) : projects.length === 0 ? (
        <p className="state-message">Nothing is assigned to you yet.</p>
      ) : (
        <ul className="project-grid">
          {projects.map((project) => (
            <li className="project-card" key={project._id}>
              <h3 className="project-card-name">
                <Link to={`/projects/${project._id}`}>{project.name}</Link>
              </h3>

              <p className="project-card-description">{project.description}</p>

              {/* populate gives null if the roster was deleted */}
              <p className="details-progress-count">
                Class: {project.roster?.name ?? "no class"}
              </p>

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
    </section>
  );
}

export default AssignedProjects;
