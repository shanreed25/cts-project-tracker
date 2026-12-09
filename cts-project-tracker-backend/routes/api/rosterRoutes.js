import { Router } from "express";
import mongoose from "mongoose";
import User from "../../models/User.js";
import Roster from "../../models/Roster.js";
import { authMiddleware, requireRole } from "../../utils/auth.js";

const router = Router();

/*
  POST /api/rosters
  admin only route that creates an 
  empty roster with a class name
*/
router.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  /* reads only the name
     the body can't set students 
     or an instructor here
  */
  const { name } = req.body;

  /*
    missing name gives a ValidationError
    a repeated name gives a duplicate key error
    the errorHandler turns both into 400 responses
  */
  const roster = await Roster.create({ name }); //runs the schema validation

  res.status(201).json(roster);
});

/*
  GET /api/rosters
  admin only route that returns 
  every roster for the rosters page
*/
router.get("/", authMiddleware, requireRole("admin"), async (req, res) => {
  const rosters = await Roster.find()
    .sort({ name: 1 }) // A to Z
    /*
      populate swaps each stored id for the user document,
      and the second argument keeps only these fields
      so no extra user data is sent
    */
    .populate("instructor", "username email")
    .populate("students", "username email");

  res.json(rosters);
});

/*
  PUT /api/rosters/:id/students
  admin only route that replaces 
  the roster's student list
  body: { studentIds: ["id1", "id2"] }
*/
router.put(
  "/:id/students",
  authMiddleware,
  requireRole("admin"),
  async (req, res) => {
    const { studentIds } = req.body;

    // must be an array of strings
    if (
      !Array.isArray(studentIds) ||
      !studentIds.every((id) => typeof id === "string")
    ) {
      return res
        .status(400)
        .json({ message: "studentIds must be a list of ids" });
    }

    // a Set removes repeated ids
    const uniqueIds = [...new Set(studentIds)];

    const roster = await Roster.findById(req.params.id);

    if (!roster) {
      return res.status(404).json({ message: "Roster not found" });
    }

    /*
      sanitizeFilter is on
      so a plain $in would be treated as
      a value to match and find nothing; 
      mongoose.trusted marks it as valid
      code it can trust

      finds every user who is a student and
      whose _id is in uniqueIds
    */
    const students = await User.find({
      _id: mongoose.trusted({ $in: uniqueIds }),
      role: "student",
    });

    // id is missing or is not a valid student id
    if (students.length !== uniqueIds.length) {
      return res
        .status(400)
        .json({ message: "Every id must belong to a student" });
    }

    roster.students = uniqueIds;
    await roster.save();

    // swap the ids for usernames and emails
    await roster.populate([
      { path: "instructor", select: "username email" },
      { path: "students", select: "username email" },
    ]);

    res.json(roster);
  },
);

/*
  PUT /api/rosters/:id/instructor
  admin only route that sets or 
  clears the roster's instructor
  to set, body: { instructorId: "id" } 
  to clear, body: { instructorId: null }
*/
router.put(
  "/:id/instructor",
  authMiddleware,
  requireRole("admin"),
  async (req, res) => {
    const { instructorId } = req.body;

    if (instructorId !== null && typeof instructorId !== "string") {
      return res
        .status(400)
        .json({ message: "instructorId must be an id or null" });
    }

    const roster = await Roster.findById(req.params.id);

    if (!roster) {
      return res.status(404).json({ message: "Roster not found" });
    }

    if (instructorId === null) {
      roster.instructor = null; // clear the instructor
    } else {

      const instructor = await User.findOne({
        _id: instructorId,
        role: "instructor",
      });

      if (!instructor) {
        return res.status(400).json({
          message: "Instructor must be a user with the instructor role",
        });
      }

      roster.instructor = instructor._id;
    }

    await roster.save();

    // use usernames and emails instead  of ids
    await roster.populate([
      { path: "instructor", select: "username email" },
      { path: "students", select: "username email" },
    ]);

    res.json(roster);
  },
);


/*
  GET /api/rosters/mine
  instructor only route that returns the rosters
  where the logged in user is the assigned instructor
  using the pattern /mine instead of /:instructorId 
  because there will be no id in the URL to tamper 
  (just using a different pattern to learn the difference)
*/
router.get(
  "/mine",
  authMiddleware,
  requireRole("instructor"),
  async (req, res) => {

    const rosters = await Roster.find({ instructor: req.user._id })
      .sort({ name: 1 }) // A to Z
      // only students are populated
      .populate("students", "username email");

    /* rosters should never be combined 
       each roster stays a separate object
    */
    res.json(rosters);
  },
);

export default router;
