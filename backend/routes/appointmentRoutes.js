
const express = require("express");
const router = express.Router();

const {
    addAppointment,
    getAppointments,
    getAppointmentById,
    updateAppointment,
    deleteAppointment
} = require("../controllers/appointmentController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All appointment routes require authentication
router.use(protect);

// Admin, Receptionist and Patient can book appointments
router.post(
    "/",
    authorizeRoles("admin", "receptionist", "patient"),
    addAppointment
);

// Admin, Doctor, Receptionist and Patient can view appointments
router.get(
    "/",
    authorizeRoles("admin", "doctor", "receptionist", "patient"),
    getAppointments
);

// View individual appointment
router.get(
    "/:id",
    authorizeRoles("admin", "doctor", "receptionist", "patient"),
    getAppointmentById
);

// Admin and Receptionist can reschedule appointments
router.put(
    "/:id",
    authorizeRoles("admin", "receptionist"),
    updateAppointment
);

// Only Admin can permanently delete appointments
router.delete(
    "/:id",
    authorizeRoles("admin"),
    deleteAppointment
);

module.exports = router;
