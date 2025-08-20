const pool = require("../config/db");

// Create a new room
async function createRoom({ room_number, type, description, status }) {
  const [result] = await pool.query(
    "INSERT INTO rooms (room_number, type, description, status) VALUES (?, ?, ?, ?)",
    [room_number, type, description, status]
  );
  return result.insertId;
}

// Get all rooms
async function getRooms() {
  const [rows] = await pool.query("SELECT * FROM rooms ORDER BY created_at DESC");
  return rows;
}

// Get single room by ID
async function getRoomById(id) {
  const [rows] = await pool.query("SELECT * FROM rooms WHERE id = ?", [id]);
  return rows[0];
}

// Update a room
async function updateRoom(id, { room_number, type, description, status }) {
  await pool.query(
    "UPDATE rooms SET room_number = ?, type = ?, description = ?, status = ? WHERE id = ?",
    [room_number, type, description, status, id]
  );
}

// Delete a room
async function deleteRoom(id) {
  await pool.query("DELETE FROM rooms WHERE id = ?", [id]);
}
// Get rooms by status
async function getRoomsByStatus(status) {
  const [rows] = await pool.query(
    "SELECT * FROM rooms WHERE status = ? ORDER BY created_at DESC",
    [status]
  );
  return rows;
}

module.exports = {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  getRoomsByStatus,
};