const bcrypt = require("bcryptjs");
const {
  findUserById,
  getAllUsers,
  updateUser,
  updateUserPassword,
  deleteUser
} = require("../models/userModel");
const { logActivity } = require("../services/activityLogService");

async function safeLogActivity(data) {
  try {
    await logActivity(data);
  } catch (err) {
    console.error("Failed to log activity:", err.message);
  }
}

async function getUsers(req, res) {
  try {
    const users = await getAllUsers();
    await safeLogActivity({ user_id: req.user.id, action: "get_users", description: `User retrieved all users`, ip_address: req.ip || req.connection.remoteAddress });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getUserById(req, res) {
  try {
    const user = await findUserById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    await safeLogActivity({ user_id: req.user.id, action: "get_user", description: `User retrieved details for user ID: ${req.params.id}`, ip_address: req.ip || req.connection.remoteAddress });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateUserById(req, res) {
  const { username, role } = req.body;
  if (!username) return res.status(400).json({ error: "Username is required" });

  try {
    const updated = await updateUser(req.params.id, username, role);
    if (!updated) return res.status(404).json({ error: "User not found" });

    await safeLogActivity({ user_id: req.user.id, action: "update_user", description: `User updated details for user ID: ${req.params.id}`, ip_address: req.ip || req.connection.remoteAddress });
    res.json({ message: "User updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateUserPasswordById(req, res) {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: "Password is required" });

  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const updated = await updateUserPassword(req.params.id, passwordHash);
    if (!updated) return res.status(404).json({ error: "User not found" });

    await safeLogActivity({ user_id: req.user.id, action: "update_password", description: `User updated password for user ID: ${req.params.id}`, ip_address: req.ip || req.connection.remoteAddress });
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteUserById(req, res) {
  if (parseInt(req.params.id) === req.user.id) return res.status(400).json({ error: "Cannot delete your own account" });

  try {
    const deleted = await deleteUser(req.params.id);
    if (!deleted) return res.status(404).json({ error: "User not found" });

    await safeLogActivity({ user_id: req.user.id, action: "delete_user", description: `User deleted user ID: ${req.params.id}`, ip_address: req.ip || req.connection.remoteAddress });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  getUsers,
  getUserById,
  updateUserById,
  updateUserPasswordById,
  deleteUserById
};
