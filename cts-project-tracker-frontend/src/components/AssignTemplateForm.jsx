import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch.js";
import "../styles/NewProjectForm.css"; // reuses the new project form's layout classes

/*
  shown on a template's details page
  picks one roster and copies the template to every student in it
*/
function AssignTemplateForm({ templateId, onAssigned }) {
  const { user, token } = useAuth();

  /*
    admins can assign through any roster, instructors only through their own,
    and each route sends 403 to the other role, so the path depends on the role
  */
  const rostersPath = user.role === "admin" ? "/api/rosters" : "/api/rosters/mine";

  // named rostersLoading and rostersError so they do not clash with the form's own state
  const {
    data: rosters,
    loading: rostersLoading,
    error: rostersError,
  } = useFetch(rostersPath);

  const [rosterId, setRosterId] = useState(""); // "" means nothing chosen yet
  const [result, setResult] = useState(""); // the success message
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setResult("");
    setSaving(true); // disables the button, so a double click cannot send two requests

    try {
      const { assignedCount, skippedCount } = await apiRequest(
        `/api/templates/${templateId}/assign`,
        { method: "POST", body: { rosterId }, token },
      );

      // builds a message like "Assigned to 3 students. 1 already had it."
      let message = `Assigned to ${assignedCount} ${assignedCount === 1 ? "student" : "students"}.`;
      if (skippedCount > 0) {
        message += ` ${skippedCount} already had it.`;
      }
      setResult(message);

      // tells the page to reload the progress table
      // ?. so the form still works if a page does not pass onAssigned
      onAssigned?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // the dropdown needs rosters, so these cases replace the whole form
  if (rostersLoading) {
    return <p className="state-message">Loading rosters...</p>;
  }

  if (rostersError) {
    return (
      <p className="state-error" role="alert">
        Could not load rosters: {rostersError}
      </p>
    );
  }

  if (rosters.length === 0) {
    return (
      <p className="state-message">
        {user.role === "admin"
          ? "There are no rosters yet. Create one on the Rosters page."
          : "No rosters are assigned to you yet, so this template cannot be assigned."}
      </p>
    );
  }

  return (
    <form className="new-project-form" onSubmit={handleSubmit}>
      <h2 className="new-project-title">Assign to a roster</h2>

      <div className="new-project-field">
        <label className="form-label" htmlFor="assignRoster">
          Roster
        </label>
        <select
          className="form-input"
          id="assignRoster"
          value={rosterId}
          onChange={(e) => {
            setRosterId(e.target.value);
            setResult(""); // an old message would be confusing next to a new choice
            setError("");
          }}
          required // the empty first option does not count, so the form cannot be sent without a roster
        >
          <option value="">Choose a roster</option>
          {rosters.map((roster) => (
            <option key={roster._id} value={roster._id} disabled={roster.students.length === 0} >
              {/* both roster routes populate students, so length is the class size */}
              {roster.name} ({roster.students.length}{" "}
              {roster.students.length === 1 ? "student" : "students"})
            </option>
          ))}
        </select>
      </div>

      {/* role="status" makes screen readers announce the message when it appears */}
      {result && (
        <p className="state-message" role="status">
          {result}
        </p>
      )}

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? "Assigning..." : "Assign"}
      </button>
    </form>
  );
}

export default AssignTemplateForm;