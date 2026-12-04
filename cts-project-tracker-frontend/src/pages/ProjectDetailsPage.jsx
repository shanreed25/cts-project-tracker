import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { apiRequest } from "../utils/api.js";
import NewTaskForm from "../components/NewTaskForm";
import TaskItem from "../components/TaskItem";
import EditProjectModal from "../components/EditProjectModal";

function ProjectDetailsPage() {
  /*
  useParams reads the :id part of the URL /projects/:id
  */
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [isEditing, setIsEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getProjectAndTasks() {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("token");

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

  //=========================TASK HANDLERS================================
  // create task, and new array with the new task last
  function handleTaskCreated(task) {
    setTasks((prev) => [...prev, task]);
  }

  // creates a new array with only the matching task replaced
  function handleTaskUpdated(updatedTask) {
    setTasks((prev) =>
      prev.map((task) => (task._id === updatedTask._id ? updatedTask : task)),
    );
  }

  // creates a new array without the matching task
  function handleTaskDeleted(taskId) {
    setTasks((prev) => prev.filter((task) => task._id !== taskId));
  }

  //=========================PROJECT HANDLERS================================

  function handleProjectSaved(updatedProject) {
    setProject(updatedProject);
    setIsEditing(false);
  }

  async function handleDeleteProject() {
    // stop if the user clicks Cancel
    if (!window.confirm(`Delete "${project.name}" and all of its tasks?`)) {
      return;
    }

    setDeleteError("");
    setDeleting(true);

    try {
      const token = localStorage.getItem("token");
      await apiRequest(`/api/projects/${project._id}`, {
        method: "DELETE",
        token,
      });

      /* 
          after deleting the project no longer exists
          this will leave the project details page a go to home page
          replace: true used so the Back button will not allow you
          try to return to a deleted project details page
      */
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(err.message);

      setDeleting(false);
    }
  }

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

      <button
        type="button"
        onClick={() => setIsEditing(true)}
        disabled={deleting}
      >
        Edit project
      </button>

      <button type="button" onClick={handleDeleteProject} disabled={deleting}>
        {deleting ? "Deleting..." : "Delete project"}
      </button>

      {deleteError && <p role="alert">{deleteError}</p>}

      {isEditing && (
        <EditProjectModal
          project={project}
          onClose={() => setIsEditing(false)}
          onSaved={handleProjectSaved}
        />
      )}

      <NewTaskForm projectId={project._id} onTaskCreated={handleTaskCreated} />

      <h2>Tasks</h2>

      {tasks.length === 0 ? (
        <p>This project has no tasks yet.</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onTaskUpdated={handleTaskUpdated}
              onTaskDeleted={handleTaskDeleted}
            />
          ))}
        </ul>
      )}
    </>
  );
}

export default ProjectDetailsPage;
