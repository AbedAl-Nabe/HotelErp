const express = require("express");
const { addRoom, viewRooms, viewRoomById, editRoom, removeRoom } = require("../controllers/roomController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, addRoom);         // Create
router.get("/", authMiddleware, viewRooms);        // Read all
router.get("/:id", authMiddleware, viewRoomById);  // Read single ✅
router.put("/update/:id", authMiddleware, editRoom);      // Update
router.delete("/:id", authMiddleware, removeRoom); // Delete

module.exports = router;
