import useFetch from "../hooks/useFetch.js";
import { getPercent } from "../utils/progress.js";
import "../styles/AdminPage.css"; // reuses table-box and admin-table, like RostersPage
import "../styles/AssignmentProgress.css";

/*
  shown on a template's details page, below the assign form.
  one row per student copy: class, student, and a progress bar
*/
function AssignmentProgress({ templateId }) {
  // rows comes back as an array, so the default [] is right
  const {
    data: rows,
    loading,
    error,
  } = useFetch(`/api/templates/${templateId}/assignments`);

  return (
    <section className="assignment-progress">
      <h2 className="details-tasks-heading">Student progress</h2>

      {loading ? (
        <p className="state-message">Loading progress...</p>
      ) : error ? (
        <p className="state-error" role="alert">
          Could not load progress: {error}
        </p>
      ) : rows.length === 0 ? (
        <p className="state-message">
          This template is not assigned to anyone yet.
        </p>
      ) : (
        <div className="table-box">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Student</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                // same helper as the dashboard cards and the details page
                const percent = getPercent(row.doneTasks, row.totalTasks);

                return (
                  <tr key={row._id}>
                    {/* ?. and ?? cover a deleted roster or user (populate gives null) */}
                    <td>{row.roster?.name ?? "No class"}</td>
                    <td>
                      {row.student
                        ? `${row.student.username} (${row.student.email})`
                        : "Deleted user"}
                    </td>
                    <td>
                      <div
                        className="progress-track assignment-progress-track"
                        role="progressbar"
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Tasks done by ${row.student?.username ?? "student"}`}
                      >
                        <div
                          className="progress-fill"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="assignment-progress-count">
                        {row.totalTasks === 0
                          ? "No tasks"
                          : `${row.doneTasks} of ${row.totalTasks} done`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AssignmentProgress;
