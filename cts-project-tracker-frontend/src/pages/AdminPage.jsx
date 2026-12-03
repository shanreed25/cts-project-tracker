import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api.js';

function AdminPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function getUsers() {
      try {
        const token = localStorage.getItem('token');
        // GET /api/users is admin only and the backend needs the token
        const data = await apiRequest('/api/users', { token });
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

  if (loading) {
    return <p>Loading users...</p>
  };

  if (error) {
    return <p role="alert">{error}</p>
  };

  return (
    <>
      <h1>Manage users</h1>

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
              <td>{user.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default AdminPage;
