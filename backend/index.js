require("dotenv").config(); // Make sure .env is loaded
const express = require("express");
const cors = require("cors");
const pool = require("./config/db"); // Your MySQL connection

// Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const activityLogRoutes = require("./routes/activityLogRoutes");
const roomRoutes = require("./routes/roomRoutes");
const guestRoutes = require("./routes/guestRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const chargesRoutes = require("./routes/chargesRoutes");
const paymentsRoutes = require("./routes/paymentsRoutes");
const ActionsRoutes = require("./routes/userActionRoutes");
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
app.use("/api/payments", paymentsRoutes);
app.use("/api/user-actions", ActionsRoutes);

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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
