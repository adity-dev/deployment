const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { fail } = require("../utils/api");

async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7) : null;
    if (!token) return fail(res, "Authentication required", 401);
    const payload = jwt.verify(token, process.env.JWT_SECRET || "development-secret");
    const user = await User.findById(payload.id);
    if (!user) return fail(res, "User no longer exists", 401);
    req.user = user;
    next();
  } catch {
    return fail(res, "Invalid or expired token", 401);
  }
}

function admin(req, res, next) {
  if (req.user.role !== "admin") return fail(res, "Administrator access required", 403);
  next();
}

module.exports = { protect, admin };
