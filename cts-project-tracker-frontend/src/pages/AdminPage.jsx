import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { ROLES } from "../utils/constants.js";
import { useAuth } from "../context/AuthContext";
import "../styles/AdminPage.css";

function AdminPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [changeRoleError, setChangeRoleError] = useState("");

  const { user: currentUser, token } = useAuth();

  useEffect(() => {
    async function getUsers() {
      try {
        // GET /api/users is admin only and the backend needs the token
        const data = await apiRequest("/api/users", { token });
        setUsers(data);
      } catch (err) {
        /*
          expired or missing token is 401
          not an admin is 403
        */
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getUsers();
  }, [token]);

  async function handleRoleChange(userId, newRole) {
    setChangeRoleError("");

    try {
      const updatedUser = await apiRequest(`/api/users/${userId}/role`, {
        method: "PATCH",
        body: { role: newRole },
        token,
      });

      setUsers((prev) =>
        prev.map((user) => (user._id === updatedUser._id ? updatedUser : user)),
      );
    } catch (err) {
      setChangeRoleError(err.message);
    }
  }

  if (loading) {
    return <p className="state-message">Loading users...</p>;
  }

  if (error) {
    return (
      <p className="state-error" role="alert">
        {error}
      </p>
    );
  }

  // updates on every render
  const roleCounts = {};
  ROLES.forEach((role) => {
    roleCounts[role] = users.filter((user) => user.role === role).length;
  });

  return (
    <>
      <h1>Manage users</h1>
      {/* one card per role, in the order of ROLES */}
      <div className="stat-cards">
        {ROLES.map((role) => (
          // the class combines the shared card style with the role color, e.g. stat-card-admin
          <div className={`stat-card stat-card-${role}`} key={role}>
            <p className="stat-card-label">
              {roleCounts[role] > 1 ? `${role}s` : `${role}` }

              </p>
            <p className="stat-card-count">{roleCounts[role]}</p>
          </div>
        ))}
      </div>

      {changeRoleError && (
        <p className="state-error" role="alert">
          {changeRoleError}
        </p>
      )}

      <div className="table-box">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>
                  <select
                    className="form-input admin-role-select"
                    value={user.role}
                    onChange={(e) => handleRoleChange(user._id, e.target.value)}
                    disabled={user._id === currentUser._id}
                    aria-label={`Role for ${user.username}`}
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default AdminPage;
