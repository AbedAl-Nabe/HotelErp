const pool = require("../config/db");

const UserAction = {
  getAll: () => pool.query("SELECT * FROM user_action ORDER BY created_at DESC"),
  getById: (id) => pool.query("SELECT * FROM user_action WHERE id = ?", [id]),
  exists: ({ user_id, page, action }) =>
    pool.query(
      "SELECT * FROM user_action WHERE user_id = ? AND page = ? AND action = ?",
      [user_id, page, action]
    ),
  create: ({ user_id, page, action }) =>
    pool.query(
      "INSERT INTO user_action (user_id, page, action) VALUES (?, ?, ?)",
      [user_id, page, action]
    ),
  remove: (id) => pool.query("DELETE FROM user_action WHERE id = ?", [id]),
  removeAllForUser: (user_id) =>
    pool.query("DELETE FROM user_action WHERE user_id = ?", [user_id]),

  getUserActions: (user_id) =>
    pool.query("SELECT page, action FROM user_action WHERE user_id = ?", [user_id]),
};

module.exports = UserAction;
