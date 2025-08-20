const {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  getRoomsByStatus,  // Add this
} = require("../models/roomModel");

const { logActivity } = require("../services/activityLogService");

// Create Room
async function addRoom(req, res) {
  const { room_number, type, description, status } = req.body;
  try {
    const roomId = await createRoom({ room_number, type, description, status });

    await logActivity({
      user_id: req.user.id,
      action: "create",
      description: `Created new room:
        - Room #: ${room_number}
        - Type: ${type}
        - Status: ${status}
        - Description: ${description || "N/A"}`,
      ip_address: req.ip,
    });

    res.status(201).json({ message: "Room created successfully", roomId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Get all Rooms
async function viewRooms(req, res) {
  try {
    const { status } = req.query;
    let rooms;

    if (status) {
      rooms = await getRoomsByStatus(status);
    } else {
      rooms = await getRooms();
    }

    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Get single Room
async function viewRoomById(req, res) {
  const { id } = req.params;
  try {
    const room = await getRoomById(id);
    if (!room) return res.status(404).json({ error: "Room not found" });
    res.json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Update Room
async function editRoom(req, res) {
  const { id } = req.params;
  console.log("Edit room called with id:", id);
  console.log("Query params:", req.query);
  console.log("Body params:", req.body);

  const updates = { ...req.query, ...req.body }; // merge query and body
  const { room_number, type, description, status } = updates;
  console.log("Merged updates:", updates);

  try {
    const oldRoom = await getRoomById(id);
    console.log("Old room from DB:", oldRoom);
    if (!oldRoom) {
      console.log("Room not found, returning 404");
      return res.status(404).json({ error: "Room not found" });
    }

    await updateRoom(id, { room_number, type, description, status });
    console.log("Room updated successfully");

    await logActivity({
      user_id: req.user.id,
      action: "update",
      description: `Updated room (ID: ${id}):
        - Old: [#${oldRoom.room_number}, ${oldRoom.type}, ${oldRoom.status}]
        - New: [#${room_number || oldRoom.room_number}, ${type || oldRoom.type}, ${status || oldRoom.status}]`,
      ip_address: req.ip,
    });

    res.json({ message: "Room updated successfully" });
  } catch (err) {
    console.error("Error in editRoom:", err);
    res.status(500).json({ error: err.message });
  }
}


// Delete Room
async function removeRoom(req, res) {
  const { id } = req.params;

  try {
    const oldRoom = await getRoomById(id);
    if (!oldRoom) return res.status(404).json({ error: "Room not found" });

    await deleteRoom(id);

    await logActivity({
      user_id: req.user.id,
      action: "delete",
      description: `Deleted room (ID: ${id}) → 
        - Room #: ${oldRoom.room_number}
        - Type: ${oldRoom.type}
        - Status: ${oldRoom.status}`,
      ip_address: req.ip,
    });

    res.json({ message: "Room deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { addRoom, viewRooms, viewRoomById, editRoom, removeRoom };
