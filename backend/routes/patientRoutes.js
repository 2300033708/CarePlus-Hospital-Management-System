
const express = require("express");
const router = express.Router();

const {
    addPatient,
    getPatients,
    getPatientById,
    updatePatient,
    deletePatient,
    linkPatientAccount,
    getMyPatientRecord
} = require("../controllers/patientController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All patient routes require authentication
router.use(protect);

// Patient can access only their own linked record
// Keep this route before /:id
router.get(
    "/my-record",
    authorizeRoles("patient"),
    getMyPatientRecord
);

// Admin and Receptionist can register patients
router.post(
    "/",
    authorizeRoles("admin", "receptionist"),
    addPatient
);

// Admin and Receptionist can view all patient records
router.get(
    "/",
    authorizeRoles("admin", "receptionist"),
    getPatients
);

// Admin and Receptionist can view a particular patient
router.get(
    "/:id",
    authorizeRoles("admin", "receptionist"),
    getPatientById
);

// Admin and Receptionist can update patient details
router.put(
    "/:id",
    authorizeRoles("admin", "receptionist"),
    updatePatient
);

// Only Admin can permanently delete patient records
router.delete(
    "/:id",
    authorizeRoles("admin"),
    deletePatient
);

// Only Admin can link patient records to login accounts
router.post(
    "/:id/link-account",
    authorizeRoles("admin"),
    linkPatientAccount
);

module.exports = router;
