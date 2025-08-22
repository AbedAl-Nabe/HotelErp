const pool = require("../config/db");

// Create Payment
async function createPayment({ reservation_id, amount, method, notes }) {
  const [result] = await pool.query(
    `INSERT INTO payments (reservation_id, amount, method, notes) VALUES (?, ?, ?, ?)`,
    [reservation_id, amount, method, notes]
  );
  return result.insertId;
}

// Get all payments for a reservation
async function getPaymentsByReservation(reservation_id) {
  const [rows] = await pool.query(
    `SELECT * FROM payments WHERE reservation_id = ? ORDER BY created_at DESC`,
    [reservation_id]
  );
  return rows;
}

// Get single payment
async function getPaymentById(id) {
  const [rows] = await pool.query(`SELECT * FROM payments WHERE id = ?`, [id]);
  return rows[0];
}

// Delete (void) payment
async function deletePayment(id) {
  await pool.query(`DELETE FROM payments WHERE id = ?`, [id]);
}

// --- Charge helpers ---

// Get charges by IDs
async function getChargesByIds(ids) {
  const [rows] = await pool.query(
    `SELECT * FROM charges WHERE id IN (?)`,
    [ids]
  );
  return rows;
}

// Update charge's paid_amount + status
async function updateChargePayment(chargeId, paidAmount, status) {
  await pool.query(
    `UPDATE charges SET paid_amount = ?, status = ? WHERE id = ?`,
    [paidAmount, status, chargeId]
  );
}

async function viewPaymentSummary(req, res) {
  try {
    const { id } = req.params; // reservation_id
    const summary = await getPaymentSummary(id);

    res.json({
      reservation_id: id,
      total_charges: summary.total_charges || 0,
      total_paid: summary.total_paid || 0,
      outstanding_balance: (summary.total_charges || 0) - (summary.total_paid || 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getPendingChargesByReservation(reservation_id) {
  const [rows] = await pool.query(
    `SELECT * FROM charges WHERE reservation_id = ? AND status = 'PENDING' ORDER BY charged_at ASC`,
    [reservation_id]
  );
  return rows;
}
async function getPaymentSummary(reservation_id) {
  const [rows] = await pool.query(
    `
    SELECT 
      (SELECT COALESCE(SUM(amount),0) FROM charges WHERE reservation_id = ?) AS total_charges,
      (SELECT COALESCE(SUM(amount),0) FROM payments WHERE reservation_id = ?) AS total_paid
  `,
    [reservation_id, reservation_id]
  );
  return rows[0];
}
async function getAllPayments() {
  const [rows] = await pool.query(`
    SELECT p.*, r.guest_id, r.room_id, r.status AS reservation_status
    FROM payments p
    JOIN reservations r ON p.reservation_id = r.id
    ORDER BY p.created_at DESC
  `);
  return rows;
}

module.exports = {
  createPayment,
  getPaymentsByReservation,
  getPaymentById,
  deletePayment,
  getChargesByIds,
  updateChargePayment,
  getPaymentSummary,
  getPendingChargesByReservation,
  getAllPayments
};