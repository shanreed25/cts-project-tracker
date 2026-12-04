import { useState } from 'react';
import { apiRequest } from '../utils/api.js';
import { useAuth } from "../context/AuthContext";

function NewProjectForm({ onProjectCreated }) {
  const { token } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors([]);
    setSaving(true);

    try {
      const newProject = await apiRequest('/api/projects', {
        method: 'POST',
        body: { name, description },
        token,
      });

      // add it to the project list on the home page
      onProjectCreated(newProject);

      setName('');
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
      <h2>New project</h2>

      <label htmlFor="projectName">Name</label>
      <input
        id="projectName"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <label htmlFor="projectDescription">Description</label>
      <textarea
        id="projectDescription"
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
        {saving ? 'Creating...' : 'Create project'}
      </button>
    </form>
  );
}

export default NewProjectForm;