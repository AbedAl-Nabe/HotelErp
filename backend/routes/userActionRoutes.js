const express = require("express");
const {
  viewUserActions,
  getUserActions,
  addUserAction,
  deleteUserAction,
  deleteAllUserActions,
  getPageActions,
  getAvailableActionsForUser,
} = require("../controllers/userActionController");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

const router = express.Router();

// --- User Actions Management (Admin Only) ---

// View all user actions
router.get("/", authMiddleware, adminMiddleware, viewUserActions);

// Get all actions a specific user currently has
router.get("/user/:user_id", authMiddleware, adminMiddleware, getUserActions);

// Get available actions that can be assigned to a user
router.get("/user/:user_id/available", authMiddleware, adminMiddleware, getAvailableActionsForUser);

// Add a user action
router.post("/", authMiddleware, adminMiddleware, addUserAction);

// Delete a user action
router.delete("/:id", authMiddleware, adminMiddleware, deleteUserAction);

// Delete all actions for a specific user
router.delete("/user/:user_id", authMiddleware, adminMiddleware, deleteAllUserActions);

// Get all pages and possible actions (reference)
router.get("/pages/actions", authMiddleware, adminMiddleware, getPageActions);

module.exports = router;
