const express = require("express");
const {
  addReservation,
  viewReservations,
  viewReservationById,
  editReservation,
  removeReservation,
} = require("../controllers/reservationController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/create", authMiddleware, addReservation);          // Create
router.get("/get", authMiddleware, viewReservations);           // Get all
router.get("/get/:id", authMiddleware, viewReservationById);    // Get by ID
router.put("/update/:id", authMiddleware, editReservation);     // Update
router.delete("/delete/:id", authMiddleware, removeReservation); // Delete

module.exports = router;
