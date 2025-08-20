const express = require("express");
const { viewLogs } = require("../controllers/activityLogController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// View logs (only authorized users)
router.get("/", authMiddleware, viewLogs);

module.exports = router;
