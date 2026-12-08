import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { STATUSES, STATUS_KEYS } from "../utils/constants.js";
import EditTaskModal from "./EditTaskModal";
import { useAuth } from "../context/AuthContext";
import "../styles/TaskItem.css";

function TaskItem({ task, onTaskUpdated, onTaskDeleted }) {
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
    if (!window.confirm(`Delete "${task.title}"?`)) {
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

  return (
    <li className={`task-card task-card-${STATUS_KEYS[task.status]}`}>
      <h4 className="task-card-title">{task.title}</h4>
      <p className="task-card-description">{task.description}</p>

      <div className="task-card-actions">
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
      </div>

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {isEditing && (
        <EditTaskModal
          task={task}
          onClose={() => setIsEditing(false)}
          onSaved={handleSaved}
        />
      )}
    </li>
  );
}

export default TaskItem;
