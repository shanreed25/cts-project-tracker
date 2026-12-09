import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import "../styles/Modal.css";

function RosterStudentsModal({ roster, onClose, onSaved }) {
  const { token } = useAuth();
  const dialogRef = useRef(null);

  /* 
    all student accounts
    for the student list
  */
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  /* the ids that are checked
    starts with the roster's 
    current students
    */
  const [selectedIds, setSelectedIds] = useState(
    roster.students.map((student) => student._id),
  );

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  /* if the student list cannot load this will be true
     added to the save button so it stays disabled
  */
  const [loadFailed, setLoadFailed] = useState(false);

  // students search
  const [search, setSearch] = useState("");

  // open the dialog
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) {
      //keeps StrictMode from opening it twice
      dialog.showModal();
    }
  }, []);

  //set students
  useEffect(() => {
    async function getStudents() {
      try {
        const users = await apiRequest("/api/users", { token }); // get all users
        const studentList = users.filter((user) => user.role === "student"); //keep only the students

        setStudents(studentList);

        /*
          selectedIds is the roster's saved students
          a student can be promoted to instructor or admin
          so they would have no checkbox
          a Set asks "is this id in the list of current students"
          for each id in the list
        */
        const studentIds = new Set(studentList.map((student) => student._id));

        // keep only the ticked ids that still belong to a student
        setSelectedIds((prev) => prev.filter((id) => studentIds.has(id)));
      } catch (err) {
        setError(err.message);
        setLoadFailed(true); //could not load students
      } finally {
        setLoading(false);
      }
    }

    getStudents();
  }, [token]);

  /*
    adding students
    uncheck removes the id with filter
    check adds it with a new array
    */
  function handleToggle(studentId) {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId],
    );
  }

  //update roster
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const updatedRoster = await apiRequest(
        `/api/rosters/${roster._id}/students`,
        {
          method: "PUT",
          body: { studentIds: selectedIds },
          token,
        },
      );

      // updates this roster and closes the modal
      onSaved(updatedRoster);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  /*
    search is case-insensitive and can search for a
    match on username or email and an empty search 
    matches everything
  */
  const searchText = search.trim().toLowerCase();
  const visibleStudents = students.filter(
    (student) =>
      student.username.toLowerCase().includes(searchText) ||
      student.email.toLowerCase().includes(searchText),
  );

  return (
    <dialog
      className="modal"
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`roster-students-heading-${roster._id}`}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <h2
          className="modal-title"
          id={`roster-students-heading-${roster._id}`}
        >
          Students in {roster.name}
        </h2>

        {loading && <p className="state-message">Loading students...</p>}

        {!loading && students.length === 0 && !error && (
          <p className="state-message">There are no student accounts yet.</p>
        )}

        {/* students list */}
        {students.length > 0 && (
          <>
            <label
              className="form-label"
              htmlFor={`student-search-${roster._id}`}
            >
              Search students
            </label>
            <input
              className="form-input"
              id={`student-search-${roster._id}`}
              type="search"
              placeholder="Username or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              // Enter inside a form would submit it, so stop that here
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
            />

            {/* checked students stay counted even when the search hides them */}
            <p className="state-message" role="status">
              {selectedIds.length} selected
            </p>

            <fieldset>
              <legend className="form-label">Select students</legend>

              {visibleStudents.length === 0 && (
                <p className="state-message">No students match your search.</p>
              )}

              {visibleStudents.map((student) => (
                <div key={student._id}>
                  <input
                    type="checkbox"
                    id={`student-${roster._id}-${student._id}`}
                    checked={selectedIds.includes(student._id)}
                    onChange={() => handleToggle(student._id)}
                  />{" "}
                  <label htmlFor={`student-${roster._id}-${student._id}`}>
                    {student.username} ({student.email})
                  </label>
                </div>
              ))}
            </fieldset>
          </>
        )}

        {error && (
          <div className="state-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {/* modal buttons */}
        <div className="modal-actions">
          <button
            className="btn btn-secondary"
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={saving || loading || loadFailed}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default RosterStudentsModal;
