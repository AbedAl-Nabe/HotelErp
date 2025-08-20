const pool = require("../config/db");

// Create guest
async function createGuest({ name, contact, id_Photo }) {
  const [result] = await pool.query(
    "INSERT INTO guests (name, contact, id_Photo) VALUES (?, ?, ?)",
    [name, contact, id_Photo]
  );
  return result.insertId;
}

// Get all guests
async function getGuests() {
  const [rows] = await pool.query("SELECT * FROM guests ORDER BY created_at DESC");
  return rows;
}

// Get guest by ID
async function getGuestById(id) {
  const [rows] = await pool.query("SELECT * FROM guests WHERE id = ?", [id]);
  return rows[0];
}

// Update guest
async function updateGuest(id, { name, contact, id_Photo }) {
  await pool.query(
    "UPDATE guests SET name = ?, contact = ?, id_Photo = ? WHERE id = ?",
    [name, contact, id_Photo, id]
  );
}

// Delete guest
async function deleteGuest(id) {
  await pool.query("DELETE FROM guests WHERE id = ?", [id]);
}

module.exports = { createGuest, getGuests, getGuestById, updateGuest, deleteGuest };
