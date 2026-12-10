import express from "express";
import Task from "../../models/Task.js";
import Project from "../../models/Project.js";
import { authMiddleware } from "../../utils/auth.js";
import {
  canManageProject,
  canViewProject,
  isAssignedStudent,
} from "../../utils/permissions.js";

const router = express.Router();

// all routes in this file needs a logged in user
router.use(authMiddleware);

// GET /api/projects/:projectId/tasks
router.get("/projects/:projectId/tasks", async (req, res) => {
  const project = await Project.findById(req.params.projectId);

  if (!project) {
    res.status(404).json({ message: "Project not found" });
    return;
  }

  // anyone who can manage the project, plus the student a copy is assigned to
  if (!canViewProject(project, req.user)) {
    res
      .status(403)
      .json({ message: "You do not have permission to access this project" });
    return;
  }

  const tasks = await Task.find({ project: project._id });
  res.json(tasks);
});

// POST /api/projects/:projectId/tasks
router.post("/projects/:projectId/tasks", async (req, res) => {
  const project = await Project.findById(req.params.projectId);

  if (!project) {
    res.status(404).json({ message: "Project not found" });
    return;
  }

  // owner only for personal projects, creator or admin for templates
  if (!canManageProject(project, req.user)) {
    res
      .status(403)
      .json({ message: "You do not have permission to access this project" });
    return;
  }

  const { title, description, status } = req.body;
  const task = await Task.create({
    title,
    description,
    status,
    project: project._id,
  });

  /*
    a new task on a template is also added to every student's copy of it,
    so students who were assigned the template earlier get the new task too
  */
  if (project.type === "template") {
    // every copy made from this template (plain equality, no mongoose.trusted needed)
    const copies = await Project.find({
      type: "assigned",
      template: project._id,
    });

    /*
      one new task per copy, saved in one request.
      status is left out, so the student's task starts as "To Do"
      (whatever status the template task has does not matter to the student).
      sourceTask links it to the template task, so later edits can find it.
      an empty array (no copies yet) just saves nothing
    */
    await Task.insertMany(
      copies.map((copy) => ({
        title: task.title,
        description: task.description,
        project: copy._id,
        sourceTask: task._id,
      })),
    );
  }

  res.status(201).json(task);
});

// PUT /api/tasks/:taskId
router.put("/tasks/:taskId", async (req, res) => {
  const task = await Task.findById(req.params.taskId);

  if (!task) {
    res.status(404).json({ message: "Task not found" });
    return;
  }

  const project = await Project.findById(task.project);

  if (!project) {
    res.status(404).json({ message: "Project not found" });
    return;
  }

  const canManage = canManageProject(project, req.user);
  const isStudent = isAssignedStudent(project, req.user);

  // neither the manager nor the assigned student: no access
  if (!canManage && !isStudent) {
    res
      .status(403)
      .json({ message: "You do not have permission to access this project" });
    return;
  }

  const { title, description, status } = req.body;

  /*
    a student works through their copy by changing status only;
    title and description come from the template, so a student's are ignored
  */
  if (!isStudent) {
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
  }

  if (status !== undefined) task.status = status;

  await task.save();

  /*
    an edited title or description on a template task is copied to the same task
    in every student's copy (the copies point back to it with sourceTask).
    only title and description are set, so each student's status stays as it was.
    task.title and task.description are read after save, so they are the
    trimmed values that already passed the model's validation
  */
  if (
    project.type === "template" &&
    (title !== undefined || description !== undefined)
  ) {
    // plain equality on sourceTask, so no mongoose.trusted needed
    await Task.updateMany(
      { sourceTask: task._id },
      { title: task.title, description: task.description },
    );
  }

  res.json(task);
});

// DELETE /api/tasks/:taskId

router.delete("/tasks/:taskId", async (req, res) => {
  const task = await Task.findById(req.params.taskId);

  if (!task) {
    res.status(404).json({ message: "Task not found" });
    return;
  }

  const project = await Project.findById(task.project);

  if (!project) {
    res.status(404).json({ message: "Project not found" });
    return;
  }

  // owner only for personal projects, creator or admin for templates
  if (!canManageProject(project, req.user)) {
    res
      .status(403)
      .json({ message: "You do not have permission to access this project" });
    return;
  }

  /*
    a template task is also deleted from every student's copy
    (the copies point back to it with sourceTask).
    the copies go first, so if this fails the template task is still there
    and deleting it again cleans up the rest.
    plain equality on sourceTask, so no mongoose.trusted needed
  */
  if (project.type === "template") {
    await Task.deleteMany({ sourceTask: task._id });
  }

  await task.deleteOne();
  res.json({ message: "Task deleted" });
});

export default router;
