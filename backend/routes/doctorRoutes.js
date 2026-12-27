
const express = require("express");
const router = express.Router();

const {
    addDoctor,
    getDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor,
    linkDoctorAccount
} = require("../controllers/doctorController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All doctor routes require authentication
router.use(protect);

// Admin can add doctors
router.post(
    "/",
    authorizeRoles("admin"),
    addDoctor
);

// All authenticated roles can view doctors
router.get(
    "/",
    authorizeRoles("admin", "doctor", "receptionist", "patient"),
    getDoctors
);

// Link Doctor record with Doctor login account
// Admin only
router.post(
    "/:id/link-account",
    authorizeRoles("admin"),
    linkDoctorAccount
);

// View Doctor by ID
router.get(
    "/:id",
    authorizeRoles("admin", "doctor", "receptionist", "patient"),
    getDoctorById
);

// Only Admin can update doctor information
router.put(
    "/:id",
    authorizeRoles("admin"),
    updateDoctor
);

// Only Admin can delete doctors
router.delete(
    "/:id",
    authorizeRoles("admin"),
    deleteDoctor
);

module.exports = router;
