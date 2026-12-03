import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";

const ROLES = ['admin', 'instructor', 'student'];

function AdminPage({currentUser}) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [changeRoleError, setChangeRoleError] = useState('');

  useEffect(() => {
    async function getUsers() {
      try {
        const token = localStorage.getItem("token");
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
  }, []);
  

  async function handleRoleChange(userId, newRole) {
    setChangeRoleError('');

    try {
      const token = localStorage.getItem('token');

      const updatedUser = await apiRequest(`/api/users/${userId}/role`, {
        method: 'PATCH',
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
    return <p>Loading users...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <>
      <h1>Manage users</h1>

      {changeRoleError && <p role="alert">{changeRoleError}</p>}

      <table>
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
    </>
  );
}

export default AdminPage;
