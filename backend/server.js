
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication Routes
app.use("/api/auth", authRoutes);

// Patient Routes
app.use("/api/patients", patientRoutes);

// Doctor Routes
app.use("/api/doctors", doctorRoutes);

// Appointment Routes
app.use("/api/appointments", appointmentRoutes);

// Notification Routes
app.use("/api/notifications", notificationRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Hospital Management System Backend is Running!");
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// Connect Database and Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
