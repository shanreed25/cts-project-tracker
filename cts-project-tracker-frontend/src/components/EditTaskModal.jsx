import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../utils/api.js';
import { STATUSES } from '../utils/constants.js';
import { useAuth } from "../context/AuthContext";


function EditTaskModal({ task, onClose, onSaved }) {
  const { token } = useAuth();
  /*
    useRef gives direct access to the <dialog> element in the page,
    which is needed to call the browser's dialog.showModal().
  */
  const dialogRef = useRef(null);

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [status, setStatus] = useState(task.status);

  const [fieldErrors, setFieldErrors] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) {
      dialog.showModal();
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors([]);
    setSaving(true);

    try {
      const updatedTask = await apiRequest(`/api/tasks/${task._id}`, {
        method: 'PUT',
        body: { title, description, status },
        token,
      });

      onSaved(updatedTask);
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.errors || []);
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`edit-heading-${task._id}`}
    >
      <form onSubmit={handleSubmit}>
        <h2 id={`edit-heading-${task._id}`}>Edit task</h2>

        <label htmlFor={`edit-title-${task._id}`}>Title</label>
        <input
          id={`edit-title-${task._id}`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label htmlFor={`edit-description-${task._id}`}>Description</label>
        <textarea
          id={`edit-description-${task._id}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <label htmlFor={`edit-status-${task._id}`}>Status</label>
        <select
          id={`edit-status-${task._id}`}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUSES.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption}
            </option>
          ))}
        </select>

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

        <button type="button" onClick={onClose} disabled={saving}>
          Cancel
        </button>


        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </button>
      </form>
    </dialog>
  );
}

export default EditTaskModal;