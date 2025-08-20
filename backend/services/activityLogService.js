const { createActivityLog } = require("../models/activityLogModel");

async function logActivity({ user_id, action, description, ip_address }) {
  try {
    await createActivityLog({ user_id, action, description, ip_address });
  } catch (err) {
    console.error("Failed to log activity:", err.message);
  }
}

module.exports = { logActivity };
