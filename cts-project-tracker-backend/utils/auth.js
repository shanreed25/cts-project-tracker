import jwt from "jsonwebtoken";

const EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

export function signToken(user) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not set. Add it to your .env file.");
  }

  const payload = {
    _id: user._id.toString(),
    username: user.username,
    email: user.email,
    /*
      role saved inside the token so authMiddleware can put it on req.user
      after a role change the user has to log in again to get a token with the new role
    */
    role: user.role,
  };

  return jwt.sign(payload, secret, { expiresIn: EXPIRES_IN });
}

export function authMiddleware(req, res, next) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return next(new Error("JWT_SECRET is not set. Add it to your .env file."));
  }

  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ message: "You must be logged in to do that" });
  }

  try {
    req.user = jwt.verify(token, secret);
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Your session has expired, please log in again"
        : "Invalid token";
    return res.status(401).json({ message });
  }
}

/*
   middleware that only lets certain roles through
   only adimn: requireRole('admin')
   only admin or instructor: requireRole('admin', 'instructor')
   ...roles: gathers all the arguments into an array
*/
export function requireRole(...roles) {
  // returns the middleware function that will be called
  return (req, res, next) => {
    // authMiddleware runs first and sets req.user from the token.
    // If req.user's role is not in the allowed list, stop here.
    // 403 means "logged in, but not allowed"
    if (!roles.includes(req.user?.role)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to do that" });
    }

    // role is allowed, so move on to the route handler.
    next();
  };
}
