import { Router } from "express";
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

export default router;
