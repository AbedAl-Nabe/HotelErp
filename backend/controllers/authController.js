const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { findUserByUsername, createUser } = require("../models/userModel");
const { logActivity } = require("../services/activityLogService");

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

async function safeLogActivity(data) {
  try {
    await logActivity(data);
  } catch (err) {
    console.error("Failed to log activity:", err.message);
  }
}

// REGISTER
async function register(req, res) {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  try {
    const existingUser = await findUserByUsername(username);
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUserId = await createUser(username, passwordHash, role || "receptionist");

    const token = jwt.sign({ id: newUserId, role: role || "receptionist" }, JWT_SECRET, { expiresIn: "1h" });

    await safeLogActivity({
      user_id: newUserId,
      action: "register",
      description: `New user registered with username: ${username}`,
      ip_address: req.ip || req.connection.remoteAddress,
    });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: { id: newUserId, username, role: role || "receptionist" }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

// LOGIN
async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Username and password are required" });

  try {
    const user = await findUserByUsername(username);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "1h" });

    await safeLogActivity({
      user_id: user.id,
      action: "login",
      description: `User ${user.username} logged in`,
      ip_address: req.ip || req.connection.remoteAddress,
    });

    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

// LOGOUT (JWT-based)
async function logout(req, res) {
  try {
    await safeLogActivity({
      user_id: req.user.id,
      action: "logout",
      description: `User ${req.user.username} logged out`,
      ip_address: req.ip || req.connection.remoteAddress,
    });

    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  register,
  login,
  logout
};
