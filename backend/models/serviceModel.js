const pool = require("../config/db");

// Create a service
async function createService({ name, description, base_price }) {
  const [result] = await pool.query(
    "INSERT INTO services (name, description, base_price) VALUES (?, ?, ?)",
    [name, description, base_price]
  );
  return result.insertId;
}

// Get all services
async function getServices() {
  const [rows] = await pool.query("SELECT * FROM services ORDER BY created_at DESC");
  return rows;
}

// Get service by ID
async function getServiceById(id) {
  const [rows] = await pool.query("SELECT * FROM services WHERE id = ?", [id]);
  return rows[0];
}

// Update service (including is_active)
async function updateService(id, { name, description, base_price, is_active }) {
  await pool.query(
    "UPDATE services SET name = ?, description = ?, base_price = ?, is_active = ? WHERE id = ?",
    [name, description, base_price, is_active, id]
  );
}

// Delete service
async function deleteService(id) {
  await pool.query("DELETE FROM services WHERE id = ?", [id]);
}

module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
};
