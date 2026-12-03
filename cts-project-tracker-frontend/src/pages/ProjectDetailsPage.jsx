import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { apiRequest } from '../utils/api.js';

function ProjectDetailsPage() {
  /*
  useParams reads the :id part of the URL /projects/:id
  */
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function getProjectAndTasks() {
      setLoading(true);
      setError('');

      try {
        const token = localStorage.getItem('token');

        /*
          Promise.all starts both requests
          at once and waits for both and 
          if either one fails, Promise.all throws that error
        */
        const [projectData, taskData] = await Promise.all([
          apiRequest(`/api/projects/${id}`, { token }),
          apiRequest(`/api/projects/${id}/tasks`, { token }),
        ]);

        setProject(projectData);
        
        setTasks(taskData);
      } catch (err) {
        /* 
            should get
            404 "Project not found"
            403 not your project
            400 "Invalid id"
        */
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getProjectAndTasks();
    /*
      using [id] because if the id in the URL 
      changes then this should run again so the
      screen updates
    */
  }, [id]);

  if (loading) {
    return <p>Loading project...</p>;
  }

  if (error) {
    return (
      <>
        <p role="alert">{error}</p>
        <Link to="/">Back to dashboard</Link>
      </>
    );
  }

  return (
    <>
      <Link to="/">Back to dashboard</Link>

      <h1>{project.name}</h1>
      <p>{project.description}</p>

      <h2>Tasks</h2>

      {tasks.length === 0 ? (
        <p>This project has no tasks yet.</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task._id}>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <p>Status: {task.status}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default ProjectDetailsPage;