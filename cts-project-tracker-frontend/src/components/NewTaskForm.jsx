import { useState } from 'react';
import { apiRequest } from '../utils/api.js';
import { useAuth } from "../context/AuthContext";

function NewTaskForm({ projectId, onTaskCreated }) {
  const { token } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors([]);
    setSaving(true);

    try {
      // not sending status, the model's default "To Do" will be used
      const newTask = await apiRequest(`/api/projects/${projectId}/tasks`, {
        method: 'POST',
        body: { title, description },
        token,
      });

      onTaskCreated(newTask);

      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.errors || []);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>New task</h2>

      <label htmlFor="taskTitle">Title</label>
      <input
        id="taskTitle"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <label htmlFor="taskDescription">Description</label>
      <textarea
        id="taskDescription"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />

      {error && (
        <div role="alert">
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

      <button type="submit" disabled={saving}>
        {saving ? 'Adding...' : 'Add task'}
      </button>
    </form>
  );
}

export default NewTaskForm;