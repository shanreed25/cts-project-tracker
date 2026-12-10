import { Router } from "express";
import mongoose from "mongoose";
import Task from "../../models/Task.js";
import Roster from "../../models/Roster.js";
import User from "../../models/User.js";
import { canManageProject } from "../../utils/permissions.js";
import Project from "../../models/Project.js";
import { authMiddleware, requireRole } from "../../utils/auth.js";

const router = Router();

/*
  every template route needs a logged in instructor or admin
*/
router.use(authMiddleware, requireRole("instructor", "admin"));

/*
  POST /api/templates
  creates a template owned by the 
  logged in instructor or admin
*/
router.post("/", async (req, res) => {
  const { name, description } = req.body;

  /*
    type is set here on the server, never from the body
    user is whoever is logged in (instructor or admin), 
    the template's creator
  */
  const template = await Project.create({
    name,
    description,
    user: req.user._id,
    type: "template",
  });

  res.status(201).json(template);
});

/*
  GET /api/templates
  instructor: only the templates they created
  admin: every template
*/
router.get("/", async (req, res) => {
  // every request starts with "only templates"
  const filter = { type: "template" };

  // instructors are limited to their own; admins skip this line
  if (req.user.role === "instructor") {
    filter.user = req.user._id;
  }

  /*
    plain equality only, no $ operators, so no mongoose.trusted needed.
    populate swaps the user id for the creator's username and email,
    so the admin's list can show who made each template
  */
  const templates = await Project.find(filter)
    .sort({ name: 1 })
    .populate("user", "username email");

  res.json(templates);
});

/*
  POST /api/templates/:id/assign
  body: { rosterId, studentIds }
  studentIds is optional: an array of ids of students in that roster.
  without it, every student in the roster gets a copy (the original behavior).
  makes one copy of the template and its tasks for each chosen student.
  students who already have a copy of this template from this roster are skipped
*/
router.post("/:id/assign", async (req, res) => {
  const { rosterId, studentIds } = req.body;

  if (typeof rosterId !== "string") {
    return res.status(400).json({ message: "rosterId must be an id" });
  }

  /*
    studentIds can be left out, but if it is sent it must be
    a non-empty array of strings (checked before any database work)
  */
  if (studentIds !== undefined) {
    if (
      !Array.isArray(studentIds) ||
      !studentIds.every((id) => typeof id === "string")
    ) {
      return res
        .status(400)
        .json({ message: "studentIds must be an array of ids" });
    }

    if (studentIds.length === 0) {
      return res.status(400).json({ message: "Choose at least one student" });
    }
  }

  // an invalid id throws a CastError, which errorHandler turns into a 400
  const template = await Project.findById(req.params.id);

  // a personal project or a copy is not a template, so it is treated as not found
  if (!template || template.type !== "template") {
    return res.status(404).json({ message: "Template not found" });
  }

  // instructors can assign only their own templates, admins any template
  if (!canManageProject(template, req.user)) {
    return res
      .status(403)
      .json({ message: "You do not have permission to assign this template" });
  }

  const roster = await Roster.findById(rosterId);

  if (!roster) {
    return res.status(404).json({ message: "Roster not found" });
  }

  /*
    an instructor can assign only through a roster they are the instructor of.
    roster.instructor can be empty, so ?. avoids calling toString on null
  */
  if (
    req.user.role === "instructor" &&
    roster.instructor?.toString() !== req.user._id
  ) {
    return res
      .status(403)
      .json({ message: "You can only assign to your own rosters" });
  }

  /*
    load the roster's users who are still students
    (a student promoted to instructor stays in roster.students until an admin edits it).
    $in needs mongoose.trusted because sanitizeFilter is on
  */
  const rosterStudents = await User.find({
    _id: mongoose.trusted({ $in: roster.students }),
    role: "student",
  });

  if (rosterStudents.length === 0) {
    return res.status(400).json({ message: "This roster has no students" });
  }

  // the whole roster, unless studentIds narrows it down
  let students = rosterStudents;

  if (studentIds !== undefined) {
    // the roster's member ids as strings, so .has() can compare them with the body's strings
    const memberIds = new Set(roster.students.map((id) => id.toString()));

    /*
      every chosen id must be a member of this roster,
      so an instructor cannot reach students in rosters they do not teach
    */
    if (!studentIds.every((id) => memberIds.has(id))) {
      return res
        .status(400)
        .json({ message: "Every chosen student must be in this roster" });
    }

    // keep only the chosen members who still have the student role
    const chosenIds = new Set(studentIds);
    students = rosterStudents.filter((student) =>
      chosenIds.has(student._id.toString()),
    );

    // a member promoted to instructor is dropped above, so this can still be empty
    if (students.length === 0) {
      return res
        .status(400)
        .json({ message: "None of the chosen users are students anymore" });
    }
  }

  // copies of this template already made through this roster (plain equality, no trusted needed)
  const existingCopies = await Project.find({
    type: "assigned",
    template: template._id,
    roster: roster._id,
  });

  // a Set of student ids that already have a copy, as strings so .has() can compare them
  const alreadyAssigned = new Set(
    existingCopies.map((copy) => copy.assignedTo.toString()),
  );

  // only the students without a copy
  const newStudents = students.filter(
    (student) => !alreadyAssigned.has(student._id.toString()),
  );

  // the starter tasks to copy, loaded once and reused for every student
  const templateTasks = await Task.find({ project: template._id });

  /*
    for...of with await makes the copies one student at a time.
    each copy is a new Project, then its tasks are made with insertMany
  */
  for (const student of newStudents) {
    const copy = await Project.create({
      name: template.name,
      description: template.description,
      user: template.user, // the template's creator, so the creator can manage the copy later
      type: "assigned",
      template: template._id,
      assignedTo: student._id,
      roster: roster._id,
    });

    /*
      insertMany saves many tasks in one request.
      status is left out, so every copied task starts as "To Do".
      an empty array (a template with no tasks) just saves nothing
    */
    await Task.insertMany(
      templateTasks.map((task) => ({
        title: task.title,
        description: task.description,
        project: copy._id,
        sourceTask: task._id,
      })),
    );
  }

  // the page shows these two numbers in its success message
  res.status(201).json({
    assignedCount: newStudents.length,
    skippedCount: students.length - newStudents.length,
  });
});

/*
  GET /api/templates/:id/assignments
  one row per assigned copy of this template:
  the student, the roster (class), and how many of the copy's tasks are done
*/
router.get("/:id/assignments", async (req, res) => {
  // an invalid id throws a CastError, which errorHandler turns into a 400
  const template = await Project.findById(req.params.id);

  // same rule as assign: only a real template counts
  if (!template || template.type !== "template") {
    return res.status(404).json({ message: "Template not found" });
  }

  // the creator or any admin, the same people who can assign it
  if (!canManageProject(template, req.user)) {
    return res
      .status(403)
      .json({ message: "You do not have permission to view this template" });
  }

  /*
    every copy made from this template, from every roster.
    plain equality, so no mongoose.trusted needed here.
    populate swaps the ids for the student's name and the class name
  */
  const copies = await Project.find({ type: "assigned", template: template._id })
    .populate("assignedTo", "username email")
    .populate("roster", "name");

  const copyIds = copies.map((copy) => copy._id);

  /*
    all tasks of all copies in ONE request, instead of one request per copy.
    the second argument "project status" loads only those two fields.
    $in needs mongoose.trusted because sanitizeFilter is on
    (the ids come from the database, not from the request, so this is safe)
  */
  const tasks = await Task.find(
    { project: mongoose.trusted({ $in: copyIds }) },
    "project status",
  );

  /*
    counts the tasks per copy, for example:
    { "665a...": { total: 5, done: 2 } }
    the key is the copy id as a string
  */
  const counts = {};
  for (const task of tasks) {
    const key = task.project.toString();

    if (!counts[key]) {
      counts[key] = { total: 0, done: 0 };
    }

    counts[key].total += 1;

    if (task.status === "Done") {
      counts[key].done += 1;
    }
  }

  // one plain object per copy, holding only what the table needs
  const rows = copies.map((copy) => {
    const count = counts[copy._id.toString()];

    return {
      _id: copy._id, // the copy's id, used as the React key (and by Unassign later)
      student: copy.assignedTo, // null if the user was deleted
      roster: copy.roster, // null if the roster was deleted
      totalTasks: count?.total ?? 0, // a copy with no tasks has no entry in counts
      doneTasks: count?.done ?? 0,
    };
  });

  /*
    sort by class name, then by username inside each class.
    .sort() on the query cannot sort by populated fields, so it happens here.
    ?? "" keeps localeCompare from crashing on a deleted roster or student.
    || means: if the class names are equal (0), compare usernames instead
  */
  rows.sort(
    (a, b) =>
      (a.roster?.name ?? "").localeCompare(b.roster?.name ?? "") ||
      (a.student?.username ?? "").localeCompare(b.student?.username ?? ""),
  );

  res.json(rows);
});

/*
  DELETE /api/templates/:id/assignments/:projectId
  unassigns one student: deletes their copy of the template and its tasks.
  :id is the template, :projectId is the student's copy
*/
router.delete("/:id/assignments/:projectId", async (req, res) => {
  // an invalid id throws a CastError, which errorHandler turns into a 400
  const template = await Project.findById(req.params.id);

  if (!template || template.type !== "template") {
    return res.status(404).json({ message: "Template not found" });
  }

  // the creator or any admin, the same people who can assign it
  if (!canManageProject(template, req.user)) {
    return res
      .status(403)
      .json({ message: "You do not have permission to unassign this template" });
  }

  const copy = await Project.findById(req.params.projectId);

  /*
    the project must be a copy made from THIS template.
    without the template check, someone could put their own template id in the URL
    and delete a copy of another instructor's template.
    copy.template is an ObjectId, so compare as strings
  */
  if (
    !copy ||
    copy.type !== "assigned" ||
    copy.template?.toString() !== template._id.toString()
  ) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  // tasks first, then the copy, so a failure never leaves tasks without a project
  await Task.deleteMany({ project: copy._id });
  await copy.deleteOne();

  res.json({ message: "Assignment removed" });
});

export default router;
