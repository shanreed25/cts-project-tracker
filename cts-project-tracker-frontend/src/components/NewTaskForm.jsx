import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import "../styles/NewTaskForm.css";

function NewTaskForm({ projectId, onTaskCreated }) {
  const { token } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors([]);
    setSaving(true);

    try {
      // not sending status, the model's default "To Do" will be used
      const newTask = await apiRequest(`/api/projects/${projectId}/tasks`, {
        method: "POST",
        body: { title, description },
        token,
      });

      onTaskCreated(newTask);

      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.errors || []);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="new-task-form" onSubmit={handleSubmit}>
      <h2 className="new-task-title">New task</h2>

      {/* the fields sit in one row on desktop and wrap on phones */}
      <div className="new-task-row">
        <div className="new-task-field">
          <label className="form-label" htmlFor="taskTitle">
            Title
          </label>
          <input
            className="form-input"
            id="taskTitle"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="new-task-field new-task-field-wide">
          <label className="form-label" htmlFor="taskDescription">
            Description
          </label>
          <input
            className="form-input"
            id="taskDescription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? "Adding..." : "Add task"}
        </button>
      </div>

      {error && (
        <div className="state-error" role="alert">
          <p>{error}</p>
          {fieldErrors.length > 0 && (
            <ul>
              {fieldErrors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}

export default NewTaskForm;
