const pool = require("../config/db");
const { updateCharge, getChargeById } = require("../models/chargesModel");
const { logActivity } = require("./activityLogService");

// Check and update charge status based on amount paid
async function updateChargeStatus(chargeId, userId, ip) {
  const charge = await getChargeById(chargeId);
  if (!charge) throw new Error("Charge not found");

  // Calculate total payments for this charge
  const [rows] = await pool.query(
    "SELECT SUM(amount) as total_paid FROM payments WHERE charge_id = ?",
    [chargeId]
  );
  const totalPaid = rows[0]?.total_paid || 0;

  const newStatus = totalPaid >= charge.amount ? "PAYED" : "PENDING";

  if (newStatus !== charge.status) {
    await updateCharge(chargeId, { ...charge, status: newStatus });

    await logActivity({
      user_id: userId,
      action: "update",
      description: `Charge ID ${chargeId} status updated from ${charge.status} → ${newStatus}`,
      ip_address: ip
    });
  }

  return { chargeId, status: newStatus, totalPaid, amount: charge.amount };
}

module.exports = { updateChargeStatus };
