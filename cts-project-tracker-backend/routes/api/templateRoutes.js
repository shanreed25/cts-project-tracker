import { Router } from "express";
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

export default router;
