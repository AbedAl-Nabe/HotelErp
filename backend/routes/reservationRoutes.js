const express = require("express");
const {
  addReservation,
  viewReservations,
  viewReservationById,
  editReservation,
  removeReservation,
  checkoutReservation, // ✅ match the controller export
} = require("../controllers/reservationController");

const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// CRUD routes
router.post("/create", authMiddleware, addReservation);          // Create
router.get("/get", authMiddleware, viewReservations);           // Get all
router.get("/get/:id", authMiddleware, viewReservationById);    // Get by ID
router.put("/update/:id", authMiddleware, editReservation);     // Update
router.delete("/delete/:id", authMiddleware, removeReservation); // Delete

// ✅ Checkout route
router.put("/checkout", authMiddleware, checkoutReservation);

module.exports = router;
