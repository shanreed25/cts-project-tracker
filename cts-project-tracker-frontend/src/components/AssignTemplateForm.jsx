import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch.js";
import "../styles/NewProjectForm.css"; // reuses the new project form's layout classes
import "../styles/AssignTemplateForm.css";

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

  // the ids of the ticked students in the chosen roster
  const [selectedIds, setSelectedIds] = useState([]);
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
        { method: "POST", body: { rosterId, studentIds: selectedIds }, token },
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

  // ticks or unticks one student, always making a new array
  function handleToggle(studentId) {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId],
    );
    setResult("");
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

  /*
    the roster picked in the dropdown, calculated on each render instead of stored.
    undefined while nothing is chosen
  */
  const selectedRoster = rosters.find((roster) => roster._id === rosterId);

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
            const newRosterId = e.target.value;
            setRosterId(newRosterId);

            /*
              a new roster starts with all of its students ticked,
              so assigning to the whole class stays one click.
              both roster routes populate students, so each one has an _id
            */
            const newRoster = rosters.find((r) => r._id === newRosterId);
            setSelectedIds(newRoster ? newRoster.students.map((s) => s._id) : []);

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

      {/* the checkboxes appear once a roster is chosen */}
      {selectedRoster && (
        <fieldset className="assign-students">
          <legend className="form-label">Students</legend>

          {/* role="status" so screen readers hear the count change */}
          <p className="state-message" role="status">
            {selectedIds.length} of {selectedRoster.students.length} selected
          </p>

          {selectedRoster.students.map((student) => (
            <div key={student._id} className="assign-student">
              <input
                type="checkbox"
                id={`assign-${student._id}`}
                checked={selectedIds.includes(student._id)}
                onChange={() => handleToggle(student._id)}
              />{" "}
              <label htmlFor={`assign-${student._id}`}>
                {student.username} ({student.email})
              </label>
            </div>
          ))}
        </fieldset>
      )}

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

      {/* disabled with nothing ticked, because the backend needs at least one student */}
      <button
        className="btn btn-primary"
        type="submit"
        disabled={saving || selectedIds.length === 0}
      >
        {saving ? "Assigning..." : "Assign"}
      </button>
    </form>
  );
}

export default AssignTemplateForm;