import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { STATUSES } from "../utils/constants.js";
import EditTaskModal from './EditTaskModal';

function TaskItem({ task,onTaskUpdated }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // true when the edit modal is open
  const [isEditing, setIsEditing] = useState(false);

  async function handleStatusChange(event) {
    setError("");
    setBusy(true);

    try {
      const token = localStorage.getItem("token");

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

  return (
    <li>
      <h3>{task.title}</h3>
      <p>{task.description}</p>

      <label htmlFor={`status-${task._id}`}>Status</label>
      <select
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

      <button type="button" onClick={() => setIsEditing(true)} disabled={busy}>
        Edit
      </button>

      {error && <p role="alert">{error}</p>}

      {/* only on the page while editing; removing it also closes the dialog */}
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
