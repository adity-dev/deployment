const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const logActivity = require("../middleware/activity");
const { ok, fail } = require("../utils/api");

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "development-secret", {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt };
}

async function register(req, res, next) {
  try {
    const { name, email, phone = "", password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return fail(res, "Name, email and a password of at least 6 characters are required", 400);
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return fail(res, "Email is already registered", 409);
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, phone, passwordHash, role: "user" });
    await logActivity({ user }, "USER_REGISTRATION", `User ${user.name} registered`, user._id);
    return ok(res, { token: signToken(user), user: publicUser(user) }, "Registration successful", 201);
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return fail(res, "Email and password are required", 400);
    const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return fail(res, "Invalid email or password", 401);
    }
    await logActivity({ user }, "USER_LOGIN", `User ${user.name} logged in`, user._id);
    return ok(res, { token: signToken(user), user: publicUser(user) }, "Login successful");
  } catch (err) { next(err); }
}

async function me(req, res) {
  return ok(res, publicUser(req.user), "Current user");
}

async function updateProfile(req, res, next) {
  try {
    const allowed = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) allowed.name = req.body.name.trim();
    if (typeof req.body.phone === "string") allowed.phone = req.body.phone.trim();
    Object.assign(req.user, allowed);
    await req.user.save();
    await logActivity(req, "PROFILE_UPDATE", `User ${req.user.name} updated profile`, req.user._id);
    return ok(res, publicUser(req.user), "Profile updated");
  } catch (err) { next(err); }
}

module.exports = { register, login, me, updateProfile };
