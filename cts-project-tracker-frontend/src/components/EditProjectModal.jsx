import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import "../styles/Modal.css";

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
      className="modal"
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`edit-project-heading-${project._id}`}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <h2 className="modal-title" id={`edit-project-heading-${project._id}`}>
          {/* the same modal edits personal projects and templates */}
          {project.type === "template" ? "Edit template" : "Edit project"}
        </h2>

        <label
          className="form-label"
          htmlFor={`edit-project-name-${project._id}`}
        >
          Name
        </label>
        <input
          className="form-input"
          id={`edit-project-name-${project._id}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label
          className="form-label"
          htmlFor={`edit-project-description-${project._id}`}
        >
          Description
        </label>
        <textarea
          className="form-input"
          id={`edit-project-description-${project._id}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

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

        <div className="modal-actions">
          <button
            className="btn btn-secondary"
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default EditProjectModal;
