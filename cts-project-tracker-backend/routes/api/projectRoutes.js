import express from "express";
import Project from "../../models/Project.js";
import Task from "../../models/Task.js";
import { authMiddleware, requireRole } from "../../utils/auth.js";
import { canManageProject, canViewProject } from "../../utils/permissions.js";

const router = express.Router();

// all routes in this file needs a logged in user
router.use(authMiddleware);

// GET /api/projects, will return only the logged in user's personal projects
router.get("/", async (req, res) => {
  /*
    templates and assigned copies get their own routes
  */
  const projects = await Project.find({ user: req.user._id, type: "personal" });
  res.json(projects);
});

/*
  GET /api/projects/assigned
  student only: the copies assigned to the logged in student.
  must sit above GET /:id, or "assigned" would be read as an id
*/
router.get("/assigned", requireRole("student"), async (req, res) => {
  // plain equality only, so no mongoose.trusted needed
  const projects = await Project.find({
    type: "assigned",
    assignedTo: req.user._id, // from the token, so a student only ever gets their own
  })
    .sort({ name: 1 })
    // swaps the roster id for { _id, name }, so the card can show the class name
    .populate("roster", "name");

  res.json(projects);
});

// GET /api/projects/projectId, will return only a single project that matches the id
router.get("/:id", async (req, res) => {
  /*
    populate the roster so a copy's page can show the class name.
    personal projects and templates have no roster, so nothing changes for them
  */
  const project = await Project.findById(req.params.id).populate(
    "roster",
    "name",
  );

  if (!project) {
    res.status(404).json({ message: "Project not found" });
    return;
  }

  /*
    owner only for personal projects, creator or admin for templates and copies,
    and the assigned student can also view their copy
  */
  if (!canViewProject(project, req.user)) {
    res
      .status(403)
      .json({ message: "You do not have permission to access this project" });
    return;
  }

  res.json(project);
});

// POST /api/projects
router.post("/", async (req, res) => {
  const { name, description } = req.body;
  const project = await Project.create({
    name,
    description,
    user: req.user._id,
  });
  res.status(201).json(project);
});

// PUT /api/projects/:id
router.put("/:id", async (req, res) => {
  const project = await Project.findById(req.params.id);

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

  const { name, description } = req.body; // only name and description can be updated
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;

  await project.save();

  res.json(project);
});

// DELETE /api/projects/:id
// Deletes a project after the ownership check.
router.delete("/:id", async (req, res) => {
  const project = await Project.findById(req.params.id);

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
    without this tasks are left pointing at a project that no longer exists
    this will delete every task that belongs to this project 
  */
  await Task.deleteMany({ project: project._id });

  await project.deleteOne();

  res.json({ message: "Project deleted" });
});

export default router;
