const {
  createReservation,
  getReservations,
  getReservationById,
  updateReservation,
  deleteReservation,
} = require("../models/reservationModel");

const { logActivity } = require("../services/activityLogService");

// Create Reservation
exports.addReservation = async (req, res) => {
  const { room_id, guest_id, check_in, check_out, status } = req.body;
  try {
    const reservationId = await createReservation({ room_id, guest_id, check_in, check_out, status });

    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created new reservation:
        - Room ID: ${room_id}
        - Guest ID: ${guest_id}
        - Check-in: ${check_in}
        - Check-out: ${check_out}
        - Status: ${status}`,
      ip_address: req.ip,
    });

    res.status(201).json({ message: "Reservation created successfully", reservationId });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update Reservation
exports.editReservation = async (req, res) => {
  const { id } = req.params;
  const { room_id, guest_id, check_in, check_out, status } = req.body;

  try {
    const oldReservation = await getReservationById(id);
    if (!oldReservation) return res.status(404).json({ error: "Reservation not found" });

    await updateReservation(id, { room_id, guest_id, check_in, check_out, status });

    await logActivity({
      user_id: req.user.id,
      action: "update",
      description: `Updated reservation (ID: ${id}):
        - Old: [Room: ${oldReservation.room_id}, Guest: ${oldReservation.guest_id}, Check-in: ${oldReservation.check_in}, Check-out: ${oldReservation.check_out}, Status: ${oldReservation.status}]
        - New: [Room: ${room_id || oldReservation.room_id}, Guest: ${guest_id || oldReservation.guest_id}, Check-in: ${check_in || oldReservation.check_in}, Check-out: ${check_out || oldReservation.check_out}, Status: ${status || oldReservation.status}]`,
      ip_address: req.ip,
    });

    res.json({ message: "Reservation updated successfully" });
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

// Delete Reservation
exports.removeReservation = async (req, res) => {
  const { id } = req.params;
  try {
    const oldReservation = await getReservationById(id);
    if (!oldReservation) return res.status(404).json({ error: "Reservation not found" });

    await deleteReservation(id);

    await logActivity({
      user_id: req.user.id,
      action: "delete",
      description: `Deleted reservation (ID: ${id}) → 
        - Room ID: ${oldReservation.room_id}
        - Guest ID: ${oldReservation.guest_id}
        - Check-in: ${oldReservation.check_in}
        - Check-out: ${oldReservation.check_out}
        - Status: ${oldReservation.status}`,
      ip_address: req.ip,
    });

    res.json({ message: "Reservation deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
