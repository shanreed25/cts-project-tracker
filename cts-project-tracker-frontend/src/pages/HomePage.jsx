import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api.js';

function HomePage({ user }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function getProjects() {
      try {
        const token = localStorage.getItem('token');

        const data = await apiRequest('/api/projects', { token });

        setProjects(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getProjects();
  }, []);

  if (loading) {
    return <p>Loading projects...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <>
      <h1>Welcome, {user.username}</h1>

      <h2>My projects</h2>

      {projects.length === 0 ? (
        <p>You have no projects yet.</p>
      ) : (
        <ul>
          {projects.map((project) => (
            <li key={project._id}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default HomePage;