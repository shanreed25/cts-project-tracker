import { useState } from "react";
import { apiRequest } from "../utils/api.js";
import { ROLES } from "../utils/constants.js";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch.js";
import "../styles/AdminPage.css";

function AdminPage() {
  const {
    data: users,
    setData: setUsers,
    loading,
    error,
  } = useFetch("/api/users");

  // error from role change request
  const [changeRoleError, setChangeRoleError] = useState("");

  const { user: currentUser, token } = useAuth();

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
      <h1 className="admin-title">Manage users</h1>
      {/* one card per role, in the order of ROLES */}
      <div className="stat-cards">
        {ROLES.map((role) => (
          <div className={`stat-card stat-card-${role}`} key={role}>
            <p className="stat-card-label">
              {roleCounts[role] > 1 ? `${role}s` : `${role}`}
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
