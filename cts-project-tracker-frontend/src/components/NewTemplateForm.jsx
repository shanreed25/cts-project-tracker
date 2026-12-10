import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import "../styles/NewProjectForm.css"; // same look as the new project form

function NewTemplateForm({ onTemplateCreated }) {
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
      // the backend sets type: "template" and the creator, the body only has name and description
      const newTemplate = await apiRequest("/api/templates", {
        method: "POST",
        body: { name, description },
        token,
      });

      // tell the page so it can add the template to its list
      onTemplateCreated(newTemplate);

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
      <h2 className="new-project-title">New template</h2>

      <div className="new-project-field">
        {/* ids differ from NewProjectForm so labels never point at the wrong input */}
        <label className="form-label" htmlFor="templateName">
          Name
        </label>
        <input
          className="form-input"
          id="templateName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="new-project-field">
        <label className="form-label" htmlFor="templateDescription">
          Description
        </label>
        <textarea
          className="form-input"
          id="templateDescription"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

            {error && (
        <div className="state-error" role="alert">
          {/*
            a validation error has a list of field messages,
            which already say what is wrong, so "Validation failed" is skipped.
            any other error (server down, 403, 500) has no list,
            so its message is shown instead
          */}
          {fieldErrors.length > 0 ? (
            <>
              {fieldErrors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </>
          ) : (
            <p>{error}</p>
          )}
        </div>
      )}

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? "Creating..." : "Create template"}
      </button>
    </form>
  );
}

export default NewTemplateForm;