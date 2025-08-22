// routes/paymentsRoutes.js
const express = require("express");
const {
  addPayment,
  viewPayments,
  viewPaymentById,
  removePayment,
  viewPaymentSummary,
  addAutoPayment,
  viewAllPayments
} = require("../controllers/paymentsController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Manual (select charges)
router.post("/create", authMiddleware, addPayment);
router.get("/all", authMiddleware, viewAllPayments);
// Auto (FIFO allocation)
router.post("/auto", authMiddleware, addAutoPayment);

// Get all payments for a reservation
router.get("/reservation/:id", authMiddleware, viewPayments);

// Get single payment
router.get("/:id", authMiddleware, viewPaymentById);

// Delete (void) payment
router.delete("/delete/:id", authMiddleware, removePayment);

// Reservation financial summary
router.get("/summary/:id", authMiddleware, viewPaymentSummary);

module.exports = router;
