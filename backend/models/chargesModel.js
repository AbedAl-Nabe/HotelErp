const pool = require("../config/db");

// Create Charge
async function createCharge({ reservation_id, service_id, description, quantity, amount, status }) {
  const [result] = await pool.query(
    `INSERT INTO charges (reservation_id, service_id, description, quantity, amount, status) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [reservation_id, service_id, description, quantity, amount, status]
  );
  return result.insertId;
}

// Get all charges (with reservation and guest info)
async function getCharges() {
  const [rows] = await pool.query(`
    SELECT c.*, r.guest_id, r.room_id, r.status AS reservation_status, s.name AS service_name
    FROM charges c
    JOIN reservations r ON c.reservation_id = r.id
    LEFT JOIN services s ON c.service_id = s.id
    ORDER BY c.charged_at DESC
  `);
  return rows;
}

// Get charge by ID
async function getChargeById(id) {
  const [rows] = await pool.query("SELECT * FROM charges WHERE id = ?", [id]);
  return rows[0];
}

// Update charge
async function updateCharge(id, { reservation_id, service_id, description, quantity, amount, status }) {
  await pool.query(
    `UPDATE charges SET reservation_id = ?, service_id = ?, description = ?, quantity = ?, amount = ?, status = ? WHERE id = ?`,
    [reservation_id, service_id, description, quantity, amount, status, id]
  );
}

// Delete charge
async function deleteCharge(id) {
  await pool.query("DELETE FROM charges WHERE id = ?", [id]);
}

module.exports = { createCharge, getCharges, getChargeById, updateCharge, deleteCharge };
