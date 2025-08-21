require("dotenv").config(); // Make sure .env is loaded
const express = require("express");
const cors = require("cors");
const pool = require("./config/db"); // Your MySQL connection
const cron = require("node-cron"); // Import node-cron

// Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const activityLogRoutes = require("./routes/activityLogRoutes");
const roomRoutes = require("./routes/roomRoutes");
const guestRoutes = require("./routes/guestRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const chargesRoutes = require("./routes/chargesRoutes");
const app = express();

// Parse JSON body
app.use(express.json());

// Enable CORS
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/logs", activityLogRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/guests", guestRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/charges", chargesRoutes);
// Test DB connection
async function testDB() {
  try {
    const [rows] = await pool.query("SELECT NOW() AS now"); // simple test query
    console.log("✅ Database connected! Current time:", rows[0].now);
  } catch (err) {
    console.error("❌ Database connection failed:", err.message);
  }
}

testDB();

// Cron job: runs every 5 minutes to free up rooms whose check_out has passed
cron.schedule("*/5 * * * *", async () => {
  try {
    const now = new Date();
    const [result] = await pool.query(`
      UPDATE rooms r
      JOIN reservations res ON r.id = res.room_id
      SET r.status = 'Vacant'
      WHERE res.check_out <= ? AND res.status = 'Checked-In'
    `, [now]);
    if (result.affectedRows > 0) {
      console.log(`🔄 Updated ${result.affectedRows} rooms to Vacant at ${now.toISOString()}`);
    }
  } catch (err) {
    console.error("❌ Error updating room statuses:", err.message);
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
