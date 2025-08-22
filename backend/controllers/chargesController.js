const pool = require("../config/db");
const {
  createCharge,
  getCharges,
  getChargeById,
  updateCharge,
  deleteCharge,
} = require("../models/chargesModel");
const { logActivity } = require("../services/activityLogService");

// Create Charge
async function addCharge(req, res) {
  try {
    const { reservation_id, service_id, description, quantity } = req.body;

    if (!reservation_id || !service_id) {
      return res.status(400).json({ error: "Reservation and Service are required" });
    }

    const qty = quantity && quantity > 0 ? quantity : 1;

    // Fetch service to calculate amount
    const [service] = await pool.query("SELECT base_price FROM services WHERE id = ?", [service_id]);
    if (!service[0]) return res.status(404).json({ error: "Service not found" });

    const amount = qty * service[0].base_price;

    const chargeId = await createCharge({
      reservation_id,
      service_id,
      description: description || null,
      quantity: qty,
      amount,
      status: "PENDING"
    });

    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created new charge (ID: ${chargeId}) for reservation ${reservation_id}, service ${service_id}, quantity ${qty}, amount ${amount}`,
      ip_address: req.ip
    });

    res.status(201).json({ message: "Charge created successfully", chargeId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Get all Charges
async function viewCharges(req, res) {
  try {
    const charges = await getCharges();
    res.json(charges);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Update Charge
async function editCharge(req, res) {
  try {
    const { id } = req.params;
    const { reservation_id, service_id, description, quantity, status } = req.body;

    const oldCharge = await getChargeById(id);
    if (!oldCharge) return res.status(404).json({ error: "Charge not found" });

    let amount = oldCharge.amount;

    if (service_id || quantity) {
      const serviceRow = await pool.query("SELECT base_price FROM services WHERE id = ?", [service_id || oldCharge.service_id]);
      const basePrice = serviceRow[0][0].base_price;
      const qty = quantity || oldCharge.quantity;
      amount = basePrice * qty;
    }

    await updateCharge(id, {
      reservation_id: reservation_id || oldCharge.reservation_id,
      service_id: service_id || oldCharge.service_id,
      description: description || oldCharge.description,
      quantity: quantity || oldCharge.quantity,
      amount,
      status: status || oldCharge.status
    });

    await logActivity({
      user_id: req.user.id,
      action: "update",
      description: `Updated charge (ID: ${id}) → Old: ${JSON.stringify(oldCharge)}, New: { reservation_id: ${reservation_id || oldCharge.reservation_id}, service_id: ${service_id || oldCharge.service_id}, quantity: ${quantity || oldCharge.quantity}, amount: ${amount}, status: ${status || oldCharge.status} }`,
      ip_address: req.ip
    });

    res.json({ message: "Charge updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Delete Charge
async function removeCharge(req, res) {
  try {
    const { id } = req.params;
    const oldCharge = await getChargeById(id);
    if (!oldCharge) return res.status(404).json({ error: "Charge not found" });

    await deleteCharge(id);

    await logActivity({
      user_id: req.user.id,
      action: "delete",
      description: `Deleted charge (ID: ${id}) → ${JSON.stringify(oldCharge)}`,
      ip_address: req.ip
    });

    res.json({ message: "Charge deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Check Charges Status
async function checkChargesStatus(req, res) {
  try {
    const charges = await getCharges();

    for (let charge of charges) {
      const [payments] = await pool.query(
        "SELECT SUM(amount) as totalPaid FROM payments WHERE reservation_id = ?",
        [charge.reservation_id]
      );
      const totalPaid = payments[0].totalPaid || 0;

      const newStatus = totalPaid >= charge.amount ? "PAYED" : "PENDING";

      if (charge.status !== newStatus) {
        await updateCharge(charge.id, { ...charge, status: newStatus });

        await logActivity({
          user_id: req.user.id,
          action: "update",
          description: `Charge ID ${charge.id} status updated to ${newStatus}`,
          ip_address: req.ip
        });
      }
    }

    res.json({ message: "All charges checked and statuses updated if needed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { addCharge, viewCharges, editCharge, removeCharge, checkChargesStatus };
