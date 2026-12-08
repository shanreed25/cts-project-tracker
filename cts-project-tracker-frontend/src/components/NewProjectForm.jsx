import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import "../styles/NewProjectForm.css";

function NewProjectForm({ onProjectCreated }) {
  const { token } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors([]);
    setSaving(true);

    try {
      const newProject = await apiRequest("/api/projects", {
        method: "POST",
        body: { name, description },
        token,
      });

      // add it to the project list on the home page
      onProjectCreated(newProject);

      setName("");
      setDescription("");
    } catch (err) {
      setError(err.message);

      setFieldErrors(err.errors || []);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="new-project-form" onSubmit={handleSubmit}>
      
      <h2 className="new-project-title">New project</h2>

      <div className="new-project-field">

        <label className="form-label" htmlFor="projectName">
          Name
        </label>
        <input
          className="form-input"
          id="projectName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="new-project-field">

        <label className="form-label" htmlFor="projectDescription">
          Description
        </label>
        <textarea
          className="form-input"
          id="projectDescription"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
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

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? "Creating..." : "Create project"}
      </button>
    </form>
  );
}

export default NewProjectForm;
