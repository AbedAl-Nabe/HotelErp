const express = require("express");
const {
  addRoom,
  viewRooms,
  viewRoomById,
  editRoom,
  removeRoom,
  freeRoomsPastCheckout, // new function
} = require("../controllers/roomController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Room CRUD routes
router.post("/", authMiddleware, addRoom);
router.get("/", authMiddleware, viewRooms);
router.get("/:id", authMiddleware, viewRoomById);
router.put("/update/:id", authMiddleware, editRoom);
router.delete("/:id", authMiddleware, removeRoom);

// New endpoint to free rooms whose check_out has passed
router.post("/free-past-checkout", authMiddleware, freeRoomsPastCheckout);

module.exports = router;
