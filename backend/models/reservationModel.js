const pool = require("../config/db");

// Helper: Check if room is available
async function isRoomAvailable(room_id, check_in, check_out, excludeId = null) {
  let sql = `
    SELECT COUNT(*) AS count
    FROM reservations
    WHERE room_id = ?
      AND status != 'Cancelled'
      AND (
        (check_in <= ? AND check_out >= ?)
        OR (check_in <= ? AND check_out >= ?)
        OR (check_in >= ? AND check_out <= ?)
      )
  `;
  const params = [room_id, check_in, check_in, check_out, check_out, check_in, check_out];
  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }
  const [rows] = await pool.query(sql, params);
  return rows[0].count === 0;
}

// Create Reservation
async function createReservation({ room_id, guest_id, check_in, check_out, status }) {
  if (new Date(check_out) <= new Date(check_in)) {
    throw new Error("Check-out must be after check-in");
  }
  if (!["Checked-In", "Checked-Out", "Cancelled"].includes(status)) {
    throw new Error("Invalid status");
  }

  const available = await isRoomAvailable(room_id, check_in, check_out);
  if (!available) {
    throw new Error("Room is already booked for the selected dates");
  }

  // Insert reservation
  const [result] = await pool.query(
    "INSERT INTO reservations (room_id, guest_id, check_in, check_out, status) VALUES (?, ?, ?, ?, ?)",
    [room_id, guest_id, check_in, check_out, status]
  );

  // Update room status to "Occupied" if reservation is active
  if (status === "Checked-In") {
    await pool.query("UPDATE rooms SET status = 'Occupied' WHERE id = ?", [room_id]);
  }

  return result.insertId;
}

// Update Reservation
async function updateReservation(id, { room_id, guest_id, check_in, check_out, status }) {
  if (new Date(check_out) <= new Date(check_in)) {
    throw new Error("Check-out must be after check-in");
  }
  if (!["Checked-In", "Checked-Out", "Cancelled"].includes(status)) {
    throw new Error("Invalid status");
  }

  const available = await isRoomAvailable(room_id, check_in, check_out, id);
  if (!available) {
    throw new Error("Room is already booked for the selected dates");
  }

  // Update reservation
  await pool.query(
    "UPDATE reservations SET room_id = ?, guest_id = ?, check_in = ?, check_out = ?, status = ? WHERE id = ?",
    [room_id, guest_id, check_in, check_out, status, id]
  );

  // Update room status based on reservation status
  if (status === "Checked-In") {
    await pool.query("UPDATE rooms SET status = 'Occupied' WHERE id = ?", [room_id]);
  } else if (status === "Checked-Out" || status === "Cancelled") {
    await pool.query("UPDATE rooms SET status = 'Vacant' WHERE id = ?", [room_id]);
  }
}


// Get all Reservations
async function getReservations() {
  const [rows] = await pool.query(`
    SELECT r.id AS reservation_id, 
           g.name AS guest_name, 
           rm.room_number, rm.type AS room_type, 
           r.room_id, r.guest_id,
           r.check_in, r.check_out, r.status, r.created_at
    FROM reservations r
    JOIN guests g ON r.guest_id = g.id
    JOIN rooms rm ON r.room_id = rm.id
    ORDER BY r.created_at DESC
  `);
  return rows;
}

// Get Reservation by ID
async function getReservationById(id) {
  const [rows] = await pool.query(`
    SELECT r.id AS reservation_id, 
           g.name AS guest_name, 
           rm.room_number, rm.type AS room_type, 
           r.room_id, r.guest_id,
           r.check_in, r.check_out, r.status, r.created_at
    FROM reservations r
    JOIN guests g ON r.guest_id = g.id
    JOIN rooms rm ON r.room_id = rm.id
    WHERE r.id = ?
  `, [id]);
  return rows[0];
}

// Delete Reservation
async function deleteReservation(id) {
  await pool.query("DELETE FROM reservations WHERE id = ?", [id]);
}

module.exports = {
  createReservation,
  getReservations,
  getReservationById,
  updateReservation,
  deleteReservation
};
