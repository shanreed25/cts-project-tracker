import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import "../styles/NewProjectForm.css";

function NewRosterForm({ onRosterCreated }) {
  const { token } = useAuth();

  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState([]);

  const [createdName, setCreatedName] = useState(""); //name of the roster
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setFieldErrors([]);
    setCreatedName("");
    setSaving(true);

    try {
      const roster = await apiRequest("/api/rosters", {
        method: "POST",
        body: { name },
        token,
      });

      /*
        tell the roster page about the 
        new roster so it can be added 
        to the list
      */
      onRosterCreated(roster);

      setCreatedName(roster.name);

      setName(""); // clear the input
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.errors || []);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="new-project-form" onSubmit={handleSubmit}>
      <h2 className="new-project-title">New roster</h2>

      <div className="new-project-field">
        <label className="form-label" htmlFor="rosterName">
          Class name
        </label>
        <input
          className="form-input"
          id="rosterName"
          value={name}
          onChange={(e) => setName(e.target.value)}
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

      {createdName && (
        <p className="state-message" role="status">
          Created roster {createdName}
        </p>
      )}

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? "Creating..." : "Create roster"}
      </button>
    </form>
  );
}

export default NewRosterForm;
