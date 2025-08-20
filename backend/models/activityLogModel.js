const pool = require("../config/db");

// Insert new log
async function createActivityLog({ user_id, action, description, ip_address }) {
  await pool.query(
    "INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)",
    [user_id, action, description, ip_address]
  );
}

// Get logs with optional filters
async function getActivityLogs({ user_id, action }) {
  let query = "SELECT * FROM activity_logs WHERE 1=1";
  const params = [];

  if (user_id) {
    query += " AND user_id = ?";
    params.push(user_id);
  }

  if (action) {
    query += " AND action = ?";
    params.push(action);
  }

  query += " ORDER BY created_at DESC";

  const [rows] = await pool.query(query, params);
  return rows;
}

module.exports = { createActivityLog, getActivityLogs };
