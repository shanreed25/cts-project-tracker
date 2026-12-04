import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";

function EditProjectModal({ project, onClose, onSaved }) {
  const { token } = useAuth();
  const dialogRef = useRef(null);

  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);

  const [fieldErrors, setFieldErrors] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) {
      dialog.showModal();
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors([]);
    setSaving(true);

    try {
      const updatedProject = await apiRequest(`/api/projects/${project._id}`, {
        method: "PUT",
        body: { name, description },
        token,
      });

      onSaved(updatedProject);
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
      aria-labelledby="edit-project-heading"
    >
      <form onSubmit={handleSubmit}>
        <h2 id="edit-project-heading">Edit project</h2>

        <label htmlFor="edit-project-name">Name</label>
        <input
          id="edit-project-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label htmlFor="edit-project-description">Description</label>
        <textarea
          id="edit-project-description"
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

        <button type="button" onClick={onClose} disabled={saving}>
          Cancel
        </button>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </dialog>
  );
}

export default EditProjectModal;
