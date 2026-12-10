import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { STATUSES, STATUS_KEYS } from "../utils/constants.js";
import EditTaskModal from "./EditTaskModal";
import { useAuth } from "../context/AuthContext";
import "../styles/TaskItem.css";

/*
  showStatus: false on templates (no status dropdown)
  canEdit: false on a student's assigned copy (no Edit or Delete, status only)
  both default to true, so personal projects work as before
*/
function TaskItem({
  task,
  onTaskUpdated,
  onTaskDeleted,
  showStatus = true,
  canEdit = true,
}) {
  const { token } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // true when the edit modal is open
  const [isEditing, setIsEditing] = useState(false);

  async function handleStatusChange(event) {
    setError("");
    setBusy(true);

    try {
      const updatedTask = await apiRequest(`/api/tasks/${task._id}`, {
        method: "PUT",
        body: { status: event.target.value },
        token,
      });

      onTaskUpdated(updatedTask);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleSaved(updatedTask) {
    onTaskUpdated(updatedTask);
    setIsEditing(false);
  }

  async function handleDelete() {
    /*
     window.confirm shows the browser's confirm pop up
     with OK/Cancel options and returns true or false
     */
    /*
      only template tasks pass showStatus={false}, and deleting one
      also deletes it from every student's copy, so the warning says so
    */
    const confirmMessage = showStatus
      ? `Delete "${task.title}"?`
      : `Delete "${task.title}"?\n\nIt will also be deleted from every student's copy of this template, along with their progress on it.`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    setError("");
    setBusy(true);

    try {
      await apiRequest(`/api/tasks/${task._id}`, { method: "DELETE", token });

      onTaskDeleted(task._id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  /*
    picks the card color class from TaskItem.css
    a template task has no real status (it is always To Do),
    so template cards use the In Progress color instead
    any other task is colored by its status
  */
  const colorKey = showStatus ? STATUS_KEYS[task.status] : "template";

  return (
    <li className={`task-card task-card-${colorKey}`}>
      <h4 className="task-card-title">{task.title}</h4>
      <p className="task-card-description">{task.description}</p>

      <div className="task-card-actions">
        {showStatus && (
          <>
            <label className="sr-only" htmlFor={`status-${task._id}`}>
              Status
            </label>
            <select
              className="form-input task-card-select"
              id={`status-${task._id}`}
              value={task.status}
              onChange={handleStatusChange}
              disabled={busy}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </>
        )}

        {canEdit && (
          <>
            <button
              className="btn-text"
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={busy}
            >
              Edit
            </button>

            <button
              className="btn-text btn-text-danger"
              type="button"
              onClick={handleDelete}
              disabled={busy}
            >
              Delete
            </button>
          </>
        )}
      </div>

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {isEditing && (
        <EditTaskModal
          task={task}
          showStatus={showStatus}
          onClose={() => setIsEditing(false)}
          onSaved={handleSaved}
        />
      )}
    </li>
  );
}

export default TaskItem;
