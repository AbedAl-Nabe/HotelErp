const express = require("express");
const {
  getUsers,
  getUserById,
  updateUserById,
  updateUserPasswordById,
  deleteUserById
} = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

const router = express.Router();
router.use(authMiddleware);

// Admin-only routes
router.get("/", authMiddleware, adminMiddleware, getUsers);
router.get("/:id", authMiddleware, adminMiddleware, getUserById);
router.put("/:id", authMiddleware, adminMiddleware, updateUserById);
router.put("/:id/password", authMiddleware, adminMiddleware, updateUserPasswordById);
router.delete("/:id", authMiddleware, adminMiddleware, deleteUserById);

module.exports = router;
