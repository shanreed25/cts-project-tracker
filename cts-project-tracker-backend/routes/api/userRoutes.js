import { Router } from "express";
import bcrypt from "bcrypt";
import User, { ROLES } from "../../models/User.js";
import { signToken, authMiddleware, requireRole } from "../../utils/auth.js";

const router = Router();

// POST /api/users/register
router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  const user = await User.create({ username, email, password });

  const token = signToken(user);

  res.status(201).json({ token, user });
});

// POST /api/users/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({ message: "Incorrect email or password" });
  }

  const isCorrectPassword = await bcrypt.compare(password, user.password);

  if (!isCorrectPassword) {
    return res.status(401).json({ message: "Incorrect email or password" });
  }

  const token = signToken(user);

  res.json({ message: "Login successful", token, user });
});

/*
  admin only route: GET /api/users
  returns every user so the admin page can show a list to pick from
*/
router.get("/", authMiddleware, requireRole("admin"), async (req, res) => {
  // sort({ username: 1 }) puts the list in A to Z order by username
  const users = await User.find().sort({ username: 1 });

  res.json(users);
});

/*
  admin only route: PATCH /api/users/:id/role
  changes one user's role and PATCH is used because only one field changes
*/
router.patch(
  "/:id/role",
  authMiddleware,
  requireRole("admin"),
  async (req, res) => {
    // read only the role from the body, nothing else about the user can be changed
    const { role } = req.body;

    // anything that is not admin, instructor, or student is rejected
    if (!ROLES.includes(role)) {
      return res
        .status(400)
        .json({ message: `Role must be one of: ${ROLES.join(", ")}` });
    }

    /*
    if the only admin removes their role as admin then 
    no one will be able to reach the admin route so
    an admin should not be able to remove their own admin role
  */
    if (req.params.id === req.user._id && role !== "admin") {
      return res
        .status(400)
        .json({ message: "You cannot remove your own admin role" });
    }

    // find the user by id and set the new role.
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: "after", runValidators: true },
    );

    // avalid id that matches no user returns null
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // send back the updated user so the frontend can update its list
    res.json(user);
  },
);

export default router;
