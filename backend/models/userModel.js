const pool = require("../config/db");

// Find user by username
async function findUserByUsername(username) {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
    return rows[0];
  } catch (err) {
    console.error("DB error in findUserByUsername:", err.message);
    throw err;
  }
}

// Find user by ID
async function findUserById(id) {
  try {
    const [rows] = await pool.query("SELECT id, username, role, created_at FROM users WHERE id = ?", [id]);
    return rows[0];
  } catch (err) {
    console.error("DB error in findUserById:", err.message);
    throw err;
  }
}

// Get all users
async function getAllUsers() {
  try {
    const [rows] = await pool.query("SELECT id, username, role, created_at FROM users ORDER BY created_at DESC");
    return rows;
  } catch (err) {
    console.error("DB error in getAllUsers:", err.message);
    throw err;
  }
}

// Create user
async function createUser(username, passwordHash, role = "receptionist") {
  try {
    const [result] = await pool.query(
      "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
      [username, passwordHash, role]
    );
    return result.insertId;
  } catch (err) {
    console.error("DB error in createUser:", err.message);
    throw err;
  }
}

// Update user
async function updateUser(id, username, role) {
  try {
    const [result] = await pool.query(
      "UPDATE users SET username = ?, role = ? WHERE id = ?",
      [username, role, id]
    );
    return result.affectedRows > 0;
  } catch (err) {
    console.error("DB error in updateUser:", err.message);
    throw err;
  }
}

// Update user password
async function updateUserPassword(id, passwordHash) {
  try {
    const [result] = await pool.query(
      "UPDATE users SET password_hash = ? WHERE id = ?",
      [passwordHash, id]
    );
    return result.affectedRows > 0;
  } catch (err) {
    console.error("DB error in updateUserPassword:", err.message);
    throw err;
  }
}

// Delete user
async function deleteUser(id) {
  try {
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [id]);
    return result.affectedRows > 0;
  } catch (err) {
    console.error("DB error in deleteUser:", err.message);
    throw err;
  }
}

module.exports = {
  findUserByUsername,
  findUserById,
  getAllUsers,
  createUser,
  updateUser,
  updateUserPassword,
  deleteUser
};