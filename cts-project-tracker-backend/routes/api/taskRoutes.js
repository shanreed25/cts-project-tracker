import express from "express";
import Task from "../../models/Task.js";
import Project from "../../models/Project.js";
import { authMiddleware } from "../../utils/auth.js";
import { canManageProject } from "../../utils/permissions.js";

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

  // owner only for personal projects, creator or admin for templates
  if (!canManageProject(project, req.user)) {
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

  // owner only for personal projects, creator or admin for templates
  if (!canManageProject(project, req.user)) {
    res
      .status(403)
      .json({ message: "You do not have permission to access this project" });
    return;
  }

  const { title, description, status } = req.body;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;

  await task.save();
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

  await task.deleteOne();
  res.json({ message: "Task deleted" });
});

export default router;
