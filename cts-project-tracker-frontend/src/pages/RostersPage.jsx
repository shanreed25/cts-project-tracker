import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import NewRosterForm from "../components/NewRosterForm";
import RosterStudentsModal from "../components/RosterStudentsModal";
import "../styles/AdminPage.css";

function RostersPage() {
  const { token } = useAuth();

  const [rosters, setRosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // roster manage students modal
  const [editingRoster, setEditingRoster] = useState(null);

  // instructor accounts for the dropdowns
  const [instructors, setInstructors] = useState([]);
  // error gettig instructors
  const [instructorError, setInstructorError] = useState("");
  // id of the roster whose instructor is being saved
  const [savingRosterId, setSavingRosterId] = useState(null);

  //get the roster list
  useEffect(() => {
    async function getRosters() {
      try {
        const data = await apiRequest("/api/rosters", { token });
        setRosters(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getRosters();
  }, [token]);

  // load every user and keep only the instructors
  useEffect(() => {
    async function getInstructors() {
      try {
        const users = await apiRequest("/api/users", { token });
        setInstructors(users.filter((user) => user.role === "instructor"));
      } catch (err) {
        setInstructorError(err.message);
      }
    }

    getInstructors();
  }, [token]);

  //new roster
  function handleRosterCreated(roster) {
    setRosters((prev) => [roster, ...prev]);
  }

  // saving students to roster
  function handleStudentsSaved(updatedRoster) {
    setRosters((prev) =>
      prev.map((roster) =>
        roster._id === updatedRoster._id ? updatedRoster : roster,
      ),
    );
    setEditingRoster(null);
  }

  // set or clear a roster's instructor
  async function handleInstructorChange(rosterId, value) {
    setInstructorError("");
    setSavingRosterId(rosterId);

    try {
      const updatedRoster = await apiRequest(
        `/api/rosters/${rosterId}/instructor`,
        {
          method: "PUT",
          // "No instructor" option value is "" and is sent as null
          body: { instructorId: value === "" ? null : value },
          token,
        },
      );

      // saved roster
      setRosters((prev) =>
        prev.map((roster) =>
          roster._id === updatedRoster._id ? updatedRoster : roster,
        ),
      );
    } catch (err) {
      setInstructorError(err.message);
    } finally {
      setSavingRosterId(null);
    }
  }

  return (
    <>
      <h1 className="admin-title">Rosters</h1>

      {/* a failed request on one section shouldn't hide the whole page */}

      <NewRosterForm onRosterCreated={handleRosterCreated} />

      {loading && <p className="state-message">Loading rosters...</p>}

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && rosters.length === 0 && (
        <p className="state-message">No rosters yet.</p>
      )}

      {instructorError && (
        <p className="state-error" role="alert">
          {instructorError}
        </p>
      )}

      {/* roster list */}
      {!loading && !error && rosters.length > 0 && (
        <div className="table-box">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Class name</th>
                <th>Instructor</th>
                <th>Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rosters.map((roster) => (
                <tr key={roster._id}>
                  <td>{roster.name}</td>
                  <td>
                    <select
                      className="form-input admin-role-select"
                      // "" means none
                      value={roster.instructor ? roster.instructor._id : ""}
                      onChange={(e) =>
                        handleInstructorChange(roster._id, e.target.value)
                      }
                      disabled={savingRosterId === roster._id}
                      aria-label={`Instructor for ${roster.name}`}
                    >
                      <option value="">No instructor</option>

                      {/*
                        if the rosters saved instructor is not in the
                        instructors list yet because it may not have loaded
                        the request can failed
                        the instructor also may have changed role
                        this adds an option for this so the select can
                        still show who is saved
                      */}
                      {roster.instructor &&
                        !instructors.some(
                          (instructor) =>
                            instructor._id === roster.instructor._id,
                        ) && (
                          <option value={roster.instructor._id}>
                            {roster.instructor.username}
                          </option>
                        )}


                      {instructors.map((instructor) => (
                        <option key={instructor._id} value={instructor._id}>
                          {instructor.username}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{roster.students.length}</td>
                  <td>
                    <button
                      className="btn-text"
                      type="button"
                      onClick={() => setEditingRoster(roster)}
                    >
                      Manage students
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* adding students to a roster modal */}
      {editingRoster && (
        <RosterStudentsModal
          key={editingRoster._id}
          roster={editingRoster}
          onClose={() => setEditingRoster(null)}
          onSaved={handleStudentsSaved}
        />
      )}
    </>
  );
}

export default RostersPage;
