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
router.get("/", adminMiddleware, getUsers);
router.get("/:id", adminMiddleware, getUserById);
router.put("/:id", adminMiddleware, updateUserById);
router.put("/:id/password", adminMiddleware, updateUserPasswordById);
router.delete("/:id", adminMiddleware, deleteUserById);

module.exports = router;
