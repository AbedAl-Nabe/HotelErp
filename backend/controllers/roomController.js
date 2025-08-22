const {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  getRoomsByStatus,  // Add this
} = require("../models/roomModel");
const pool = require("../config/db");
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
async function freeRoomsPastCheckout(req, res) {
  try {
    const now = new Date();

    // Get the rooms whose checkout has passed and are still Checked-In
    const [roomsToFree] = await pool.query(`
      SELECT r.id, r.room_number, r.type, r.status AS old_status, res.id AS reservation_id, res.check_out
      FROM rooms r
      JOIN reservations res ON r.id = res.room_id
      WHERE res.check_out <= ? AND res.status = 'Checked-In'
    `, [now]);

    if (roomsToFree.length === 0) {
      return res.json({ message: "No rooms to free at the moment.", rooms: [] });
    }

    // Update these rooms to Vacant
    const roomIds = roomsToFree.map(room => room.id);
    await pool.query(`UPDATE rooms SET status = 'Vacant' WHERE id IN (?)`, [roomIds]);

    // Log activity for each room
    for (let room of roomsToFree) {
      await logActivity({
        user_id: req.user.id,
        action: "update",
        description: `Freed room #${room.room_number} (ID: ${room.id}, Type: ${room.type}) past checkout at ${now.toISOString()}`,
        ip_address: req.ip,
      });
    }

    res.json({
      message: `Updated ${roomsToFree.length} room(s) to Vacant.`,
      rooms: roomsToFree.map(room => ({
        id: room.id,
        room_number: room.room_number,
        type: room.type,
        old_status: room.old_status,
        reservation_id: room.reservation_id,
        check_out: room.check_out,
        new_status: "Vacant"
      })),
    });

  } catch (err) {
    console.error("Error freeing rooms:", err);
    res.status(500).json({ error: err.message });
  }
}


module.exports = {
  addRoom,
  viewRooms,
  viewRoomById,
  editRoom,
  removeRoom,
  freeRoomsPastCheckout, // export new function
};
