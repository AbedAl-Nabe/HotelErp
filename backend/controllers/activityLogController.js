const { getActivityLogs } = require("../models/activityLogModel");

// View logs (with filters)
async function viewLogs(req, res) {
  const { user_id, action } = req.query; // filter support: /api/logs?user_id=1&action=login

  try {
    const logs = await getActivityLogs({ user_id, action });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { viewLogs };
