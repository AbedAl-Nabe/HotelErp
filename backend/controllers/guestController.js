const { createGuest, getGuests, getGuestById, updateGuest, deleteGuest } = require("../models/guestModel");
const { logActivity } = require("../services/activityLogService");

// Create Guest
async function addGuest(req, res) {
  const { name, contact, id_Photo } = req.body;
  try {
    const guestId = await createGuest({ name, contact, id_Photo });

    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created new guest:
        - Name: ${name}
        - Contact: ${contact || "N/A"}
        - ID Photo: ${id_Photo || "N/A"}`,
      ip_address: req.ip,
    });

    res.status(201).json({ message: "Guest created successfully", guestId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Get Guests
async function viewGuests(req, res) {
  try {
    const guests = await getGuests();
    res.json(guests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Update Guest
async function editGuest(req, res) {
  const { id } = req.params;
  const { name, contact, id_Photo } = req.body;

  try {
    const oldGuest = await getGuestById(id);

    await updateGuest(id, { name, contact, id_Photo });

    await logActivity({
      user_id: req.user.id,
      action: "update",
      description: `Updated guest (ID: ${id}):
        - Old: [Name: ${oldGuest.name}, Contact: ${oldGuest.contact || "N/A"}, ID Photo: ${oldGuest.id_Photo || "N/A"}]
        - New: [Name: ${name || oldGuest.name}, Contact: ${contact || oldGuest.contact || "N/A"}, ID Photo: ${id_Photo || oldGuest.id_Photo || "N/A"}]`,
      ip_address: req.ip,
    });

    res.json({ message: "Guest updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Delete Guest
async function removeGuest(req, res) {
  const { id } = req.params;

  try {
    const oldGuest = await getGuestById(id);

    await deleteGuest(id);

    await logActivity({
      user_id: req.user.id,
      action: "delete",
      description: `Deleted guest (ID: ${id}) →
        - Name: ${oldGuest?.name}
        - Contact: ${oldGuest?.contact || "N/A"}
        - ID Photo: ${oldGuest?.id_Photo || "N/A"}`,
      ip_address: req.ip,
    });

    res.json({ message: "Guest deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { addGuest, viewGuests, editGuest, removeGuest };
