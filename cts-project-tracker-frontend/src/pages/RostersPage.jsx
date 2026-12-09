import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext";
import NewRosterForm from "../components/NewRosterForm";
import "../styles/AdminPage.css";

function RostersPage() {
  const { token } = useAuth();

  const [rosters, setRosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  function handleRosterCreated(roster) {
    setRosters((prev) => [roster, ...prev]);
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

      {!loading && !error && rosters.length > 0 && (
        <div className="table-box">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Class name</th>
                <th>Instructor</th>
                <th>Students</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default RostersPage;
