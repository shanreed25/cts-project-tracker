import express from "express";
import mongoose from "mongoose";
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

  /*
    a renamed or redescribed template passes the change on to every
    student's copy of it. project.name and project.description are read
    after save, so they are the trimmed values that passed validation.
    plain equality in the filter, so no mongoose.trusted needed
  */
  if (project.type === "template") {
    await Project.updateMany(
      { type: "assigned", template: project._id },
      { name: project.name, description: project.description },
    );
  }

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
    a template's copies are deleted with it, so no student is left
    with a copy of a template that no longer exists.
    personal projects and copies skip this block
  */
  let copiesDeleted = 0;

  if (project.type === "template") {
    // every copy made from this template, in any roster (plain equality, no trusted needed)
    const copies = await Project.find({
      type: "assigned",
      template: project._id,
    });

    // just the ids, for the two deletes below
    const copyIds = copies.map((copy) => copy._id);

    /*
      the copies' tasks first, so no task is left pointing at a deleted copy.
      $in is an operator and sanitizeFilter is on, so it needs mongoose.trusted.
      it is safe here because copyIds came from the database, not the request
    */
    await Task.deleteMany({ project: mongoose.trusted({ $in: copyIds }) });

    // then the copies themselves
    const result = await Project.deleteMany({
      _id: mongoose.trusted({ $in: copyIds }),
    });

    // deletedCount is how many copies were removed
    copiesDeleted = result.deletedCount;
  }

  /*
    without this tasks are left pointing at a project that no longer exists
    this will delete every task that belongs to this project
    (the template itself is deleted last, so if anything above fails,
    deleting it again finds and removes whatever copies are left)
  */
  await Task.deleteMany({ project: project._id });

  await project.deleteOne();

  // copiesDeleted is 0 for a personal project or a template that was never assigned
  res.json({ message: "Project deleted", copiesDeleted });
});

export default router;
