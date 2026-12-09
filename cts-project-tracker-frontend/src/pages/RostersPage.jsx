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
                    {/* instructor can be empty */}
                    {roster.instructor
                      ? roster.instructor.username
                      : "No instructor yet"}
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
