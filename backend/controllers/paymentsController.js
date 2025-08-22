const {
  createPayment,
  getPaymentsByReservation,
  getPaymentById,
  deletePayment,
  getChargesByIds,
  getPendingChargesByReservation,
  getAllPayments
} = require("../models/paymentsModel");
const { logActivity } = require("../services/activityLogService");
const pool = require("../config/db");

// Helper to update paid_amount
async function updateChargePayment(chargeId, incrementAmount) {
  await pool.query(
    `UPDATE charges
     SET paid_amount = paid_amount + ?,
         status = CASE WHEN paid_amount + ? >= amount THEN 'PAYED' ELSE 'PENDING' END
     WHERE id = ?`,
    [incrementAmount, incrementAmount, chargeId]
  );
}

// Add manual payment (select charges)
async function addPayment(req, res) {
  try {
    const { reservation_id, amount, method, notes, charge_ids } = req.body;

    // Validate required fields
    if (!reservation_id || !amount || !method || !charge_ids?.length) {
      return res.status(400).json({ error: "Reservation, amount, method, and charges are required" });
    }

    // Create the payment record
    const paymentId = await createPayment({ reservation_id, amount, method, notes });
    let remaining = amount;

    // Fetch the charges to apply payment to
    const charges = await getChargesByIds(charge_ids);
    const appliedTo = [];

    // Apply payment to each charge
    for (const charge of charges) {
      if (remaining <= 0) break;

      const unpaid = charge.amount - (charge.paid_amount || 0);
      const toApply = remaining >= unpaid ? unpaid : remaining;

      // Update the paid amount for the charge
      await updateChargePayment(charge.id, toApply);

      // Determine new status based on remaining unpaid amount
      const newUnpaid = unpaid - toApply;
      const status = newUnpaid === 0 ? "PAYED" : "PENDING";

      appliedTo.push({
        charge_id: charge.id,
        applied: toApply,
        remaining: newUnpaid,
        status
      });

      remaining -= toApply;
    }

    // Log the activity
    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created payment (ID: ${paymentId}) for reservation ${reservation_id}, amount: ${amount}, method: ${method}, charges: ${charge_ids.join(",")}`,
      ip_address: req.ip
    });

    res.status(201).json({ message: "Payment recorded successfully", paymentId, applied_to: appliedTo });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}


// Auto/FIFO payment
async function addAutoPayment(req, res) {
  try {
    const { reservation_id, amount, method, notes } = req.body;

    if (!reservation_id || !amount || !method) {
      return res.status(400).json({ error: "Reservation, amount, and method are required" });
    }

    const paymentId = await createPayment({ reservation_id, amount, method, notes });
    let remaining = amount;

    const charges = await getPendingChargesByReservation(reservation_id); // sorted by oldest first
    const appliedTo = [];

    for (const charge of charges) {
      if (remaining <= 0) break;

      const unpaid = charge.amount - (charge.paid_amount || 0);
      const toApply = remaining >= unpaid ? unpaid : remaining;

      await updateChargePayment(charge.id, toApply);

      appliedTo.push({
        charge_id: charge.id,
        applied: toApply,
        remaining: unpaid - toApply,
        status: remaining >= unpaid ? "PAYED" : "PENDING"
      });

      remaining -= toApply;
    }

    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created auto-payment (ID: ${paymentId}) for reservation ${reservation_id}, amount: ${amount}, method: ${method}, FIFO allocation`,
      ip_address: req.ip
    });

    res.status(201).json({ message: "Auto payment recorded successfully", paymentId, applied_to: appliedTo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

// Other existing endpoints
async function viewPayments(req, res) {
  try {
    const { id } = req.params;
    const payments = await getPaymentsByReservation(id);
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function viewPaymentById(req, res) {
  try {
    const { id } = req.params;
    const payment = await getPaymentById(id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function removePayment(req, res) {
  try {
    const { id } = req.params;
    const payment = await getPaymentById(id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    await deletePayment(id);

    await logActivity({
      user_id: req.user.id,
      action: "delete",
      description: `Deleted payment (ID: ${id}) → ${JSON.stringify(payment)}`,
      ip_address: req.ip
    });

    res.json({ message: "Payment deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function viewPaymentSummary(req, res) {
  try {
    const { id } = req.params;
    const summary = await pool.query(
      `SELECT SUM(amount) as total_charges, SUM(paid_amount) as total_paid
       FROM charges
       WHERE reservation_id = ?`,
      [id]
    );
    const total_charges = summary[0][0].total_charges || 0;
    const total_paid = summary[0][0].total_paid || 0;

    res.json({
      reservation_id: id,
      total_charges,
      total_paid,
      outstanding_balance: total_charges - total_paid
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function viewAllPayments(req, res) {
  try {
    const payments = await getAllPayments();
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  addPayment,
  addAutoPayment,
  viewPayments,
  viewPaymentById,
  removePayment,
  viewPaymentSummary,
  viewAllPayments
};
