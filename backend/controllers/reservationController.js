const {
  createReservation,
  getReservations,
  getReservationById,
  updateReservation,
  deleteReservation,
  checkoutReservation,
} = require("../models/reservationModel");
const pool = require("../config/db");
const { logActivity } = require("../services/activityLogService");

// Create Reservation
exports.addReservation = async (req, res) => {
  const { room_id, guest_id, check_in, check_out, status } = req.body;
  try {
    const reservationId = await createReservation({ room_id, guest_id, check_in, check_out, status });

    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created reservation ID: ${reservationId}`,
      ip_address: req.ip,
    });

    res.status(201).json({ message: "Reservation created successfully", reservationId });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all Reservations
exports.viewReservations = async (req, res) => {
  try {
    const reservations = await getReservations();
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single Reservation
exports.viewReservationById = async (req, res) => {
  const { id } = req.params;
  try {
    const reservation = await getReservationById(id);
    if (!reservation) return res.status(404).json({ error: "Reservation not found" });
    res.json(reservation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Reservation (status only)
exports.editReservation = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const reservation = await getReservationById(id);
    if (!reservation) return res.status(404).json({ error: "Reservation not found" });

    await updateReservation(id, { status });

    await logActivity({
      user_id: req.user.id,
      action: "update",
      description: `Updated reservation ID: ${id} to status: ${status}`,
      ip_address: req.ip,
    });

    res.json({ message: "Reservation updated successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete Reservation
exports.removeReservation = async (req, res) => {
  const { id } = req.params;
  try {
    await deleteReservation(id);

    await logActivity({
      user_id: req.user.id,
      action: "delete",
      description: `Deleted reservation ID: ${id}`,
      ip_address: req.ip,
    });

    res.json({ message: "Reservation deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Checkout Reservation
exports.checkoutReservation = async (req, res) => {
  try {
    const reservationId = req.body?.id;
    if (!reservationId) return res.status(400).json({ error: "Reservation ID is required" });

    // Get reservation
    const reservation = await getReservationById(reservationId);
    if (!reservation) return res.status(404).json({ error: "Reservation not found" });

    // Update reservation status to Checked-Out
    await updateReservation(reservationId, {
      room_id: reservation.room_id,
      guest_id: reservation.guest_id,
      check_in: reservation.check_in,
      check_out: reservation.check_out,
      status: "Checked-Out",
    });

    // ✅ Update the room status to Vacant
    if (reservation.room_id) {
      await pool.query("UPDATE rooms SET status = 'Vacant' WHERE id = ?", [reservation.room_id]);
    }

    // Log the activity
    await logActivity({
      user_id: req.user.id,
      action: "checkout",
      description: `Checked out reservation (ID: ${reservationId}) → Room ID: ${reservation.room_id}, Guest ID: ${reservation.guest_id}`,
      ip_address: req.ip,
    });

    res.json({
      message: "Reservation checked out successfully",
      reservation: { id: reservationId, status: "Checked-Out" },
      room: { id: reservation.room_id, status: "Vacant" },
    });
  } catch (err) {
    console.error("Error checking out reservation:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
};
