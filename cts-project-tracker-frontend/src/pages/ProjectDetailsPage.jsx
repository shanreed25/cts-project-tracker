import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { apiRequest } from "../utils/api.js";
import NewTaskForm from "../components/NewTaskForm";
import TaskItem from "../components/TaskItem";
import EditProjectModal from "../components/EditProjectModal";
import { useAuth } from "../context/AuthContext";
import { getPercent } from "../utils/progress.js";
import { STATUSES, STATUS_KEYS } from "../utils/constants.js";
import AssignTemplateForm from "../components/AssignTemplateForm";
import AssignmentProgress from "../components/AssignmentProgress";
import "../styles/ProjectDetailsPage.css";

function ProjectDetailsPage() {
  /*
  useParams reads the :id part of the URL /projects/:id
  */
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [isEditing, setIsEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // bumped after each assign; a new key makes React remount the table, which refetches
  const [progressKey, setProgressKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getProjectAndTasks() {
      setLoading(true);
      setError("");

      try {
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
  }, [id, token]);

  //=========================TASK HANDLERS================================
  // create task, and new array with the new task last
  function handleTaskCreated(task) {
    setTasks((prev) => [...prev, task]);

    /*
      on a template, the backend also added the task to every copy,
      so the progress table reloads to show the new totals
      (on other projects the table is not shown, so this changes nothing)
    */
    setProgressKey((k) => k + 1);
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

    // on a template the task was also deleted from every copy, so reload the totals
    setProgressKey((k) => k + 1);
  }

  //=========================PROJECT HANDLERS================================

  function handleProjectSaved(updatedProject) {
    setProject(updatedProject);
    setIsEditing(false);
  }

  async function handleDeleteProject() {
    /*
      deleting a template also deletes every student's copy,
      so the warning says so; a personal project keeps the short message
      (project.type is read here because isTemplate is calculated further down)
    */
    const confirmMessage =
      project.type === "template"
        ? `Delete the template "${project.name}" and all of its tasks?\n\nEvery student's copy of it will be deleted too, and their progress will be lost.`
        : `Delete "${project.name}" and all of its tasks?`;

    // stop if the user clicks Cancel
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setDeleteError("");
    setDeleting(true);

    try {
      await apiRequest(`/api/projects/${project._id}`, {
        method: "DELETE",
        token,
      });

      /* 
          after deleting the project no longer exists
          this will leave the project details page a go to home page
          replace: true used so the Back button will not allow you
          try to return to a deleted project details page

          project.type is still readable here, the state is not 
          cleared until the page leaves
      */
      navigate(project.type === "template" ? "/templates" : "/", {
        replace: true,
      });
    } catch (err) {
      setDeleteError(err.message);

      setDeleting(false);
    }
  }

  if (loading) {
    return <p className="state-message">Loading project...</p>;
  }

  if (error) {
    return (
      <>
        <p className="state-error" role="alert">
          {error}
        </p>
        <Link to="/">Back to dashboard</Link>
      </>
    );
  }

  /* 
    templates are masters for students' copies, 
    so progress means nothing on them
  */
  const isTemplate = project.type === "template";

  /* 
     a template goes back to the Templates page, 
     a personal project to the dashboard
  */
  const backPath = isTemplate ? "/templates" : "/";

  // a copy of a template, assigned to one student through a roster
  const isCopy = project.type === "assigned";

  /*
    true when the logged in student is the one this copy is assigned to.
    they work through it by changing task status only, so every other control is hidden
    (the backend refuses those requests anyway)
  */
  const isStudentCopy = isCopy && project.assignedTo === user._id;

  const doneTasksCount = tasks.filter((task) => task.status === "Done").length;

  const percent = getPercent(doneTasksCount, tasks.length);

  return (
    <>
      <Link className="details-back-link" to={backPath}>
        {isTemplate ? "Back to templates" : "Back to dashboard"}
      </Link>

      {/* ================================ Project Info ================================= */}
      <h1 className="details-title">{project.name}</h1>
      <p className="details-description">{project.description}</p>

      {/*
        GET /api/projects/:id populates the roster, so a copy shows its class name.
        ?. covers a roster that was deleted (populate gives null)
      */}
      {isCopy && (
        <p className="details-progress-count">
          Class: {project.roster?.name ?? "no class"}
        </p>
      )}

      {isTemplate ? (
        // a short label instead of the progress bar
        <p className="details-progress-count">Template</p>
      ) : (
        <>
          {tasks.length > 0 && (
            <p className="details-progress-count">{percent}% Completed</p>
          )}
          {/* progress bar track is the grey bar */}
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tasks done"
          >
            {/* 
            sits inside the progess bar
            the width changes with the data 
            so using inline style to keep it current
            
        */}
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <p className="details-progress-count">
            {tasks.length === 0
              ? "No tasks yet"
              : `${doneTasksCount} of ${tasks.length} tasks done`}
          </p>
        </>
      )}

      {/* a student cannot edit or delete their copy */}
      {!isStudentCopy && (
        <div className="details-actions">
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => setIsEditing(true)}
            disabled={deleting}
          >
            {isTemplate ? "Edit template" : "Edit project"}
          </button>

          <button
            className="btn btn-secondary details-delete-btn"
            type="button"
            onClick={handleDeleteProject}
            disabled={deleting}
          >
            {deleting
              ? "Deleting..."
              : isTemplate
                ? "Delete template"
                : "Delete project"}
          </button>
        </div>
      )}

      {deleteError && (
        <p className="state-error" role="alert">
          {deleteError}
        </p>
      )}

      {isEditing && (
        <EditProjectModal
          project={project}
          onClose={() => setIsEditing(false)}
          onSaved={handleProjectSaved}
        />
      )}

      {/* ================================ Task Form and List ================================= */}
      {/* only a template can be assigned; personal projects never show this */}
      {isTemplate && (
        <>
          <AssignTemplateForm
            templateId={project._id}
            onAssigned={() => setProgressKey((k) => k + 1)}
          />
          <AssignmentProgress key={progressKey} templateId={project._id} />
        </>
      )}

      {/* a copy's tasks come from the template, so a student cannot add any */}
      {!isStudentCopy && (
        <NewTaskForm projectId={project._id} onTaskCreated={handleTaskCreated} />
      )}

      <h2 className="details-tasks-heading">Tasks</h2>

      {isTemplate ? (
        // one plain list of starter tasks, no status columns
        tasks.length === 0 ? (
          <p className="state-message">No starter tasks yet</p>
        ) : (
          <ul className="task-column-list">
            {tasks.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                showStatus={false} // templates have no status
                onTaskUpdated={handleTaskUpdated}
                onTaskDeleted={handleTaskDeleted}
              />
            ))}
          </ul>
        )
      ) : (
        <div className="task-board">
          {/* returns one column for each status */}
          {STATUSES.map((status) => {
            // to calculat on each render
            const columnTasks = tasks.filter((task) => task.status === status);
            /*
            when an arrow function has curly braces
            it needs a return statement to give back a value
          */
            return (
              <section
                key={status}
                className={`task-column task-column-${STATUS_KEYS[status]}`}
              >
                <h3 className="task-column-heading">
                  {status} ({columnTasks.length})
                </h3>

                {columnTasks.length === 0 ? (
                  <p className="state-message">No tasks</p>
                ) : (
                  <ul className="task-column-list">
                    {columnTasks.map((task) => (
                      <TaskItem
                        key={task._id}
                        task={task}
                        canEdit={!isStudentCopy} // a student only changes status on their copy
                        onTaskUpdated={handleTaskUpdated}
                        onTaskDeleted={handleTaskDeleted}
                      />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

export default ProjectDetailsPage;
