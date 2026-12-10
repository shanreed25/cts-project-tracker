import { useState } from "react";
import useFetch from "../hooks/useFetch.js";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import { getPercent } from "../utils/progress.js";
import "../styles/AdminPage.css"; // reuses table-box and admin-table, like RostersPage
import "../styles/AssignmentProgress.css";

/*
  shown on a template's details page, below the assign form.
  one row per student copy: class, student, a progress bar, and Unassign
*/
function AssignmentProgress({ templateId }) {
  const { token } = useAuth();

  // rows comes back as an array, so the default [] is right
  const {
    data: rows,
    setData: setRows,
    loading,
    error,
  } = useFetch(`/api/templates/${templateId}/assignments`);

  // the copy whose Unassign button is busy, so only that button is disabled
  const [removingId, setRemovingId] = useState(null);

  // unassign errors get their own state, so they do not hide the whole table
  const [removeError, setRemoveError] = useState("");

  async function handleUnassign(row) {
    const name = row.student?.username ?? "this student";

    // stop if the user clicks Cancel
    if (
      !window.confirm(
        `Unassign ${name}?\n\nTheir copy of this project and all of their progress will be deleted.`,
      )
    ) {
      return;
    }

    setRemoveError("");
    setRemovingId(row._id);

    try {
      await apiRequest(`/api/templates/${templateId}/assignments/${row._id}`, {
        method: "DELETE",
        token,
      });

      // a new array without the removed copy
      setRows((prev) => prev.filter((r) => r._id !== row._id));
    } catch (err) {
      setRemoveError(err.message);
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section className="assignment-progress">
      <h2 className="details-tasks-heading">Student progress</h2>

      {removeError && (
        <p className="state-error" role="alert">
          {removeError}
        </p>
      )}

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
                <th>Actions</th>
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
                    <td>
                      <button
                        className="btn-text btn-text-danger"
                        type="button"
                        onClick={() => handleUnassign(row)}
                        disabled={removingId === row._id}
                      >
                        {removingId === row._id ? "Removing..." : "Unassign"}
                      </button>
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
