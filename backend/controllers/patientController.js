
const mongoose = require("mongoose");
const Patient = require("../models/Patient");
const User = require("../models/User");

// 1. Add New Patient
const addPatient = async (req, res) => {
    try {
        const {
            name,
            age,
            gender,
            phone,
            email,
            address,
            disease
        } = req.body;

        const patient = await Patient.create({
            name,
            age,
            gender,
            phone,
            email: email ? email.toLowerCase().trim() : undefined,
            address,
            disease
        });

        return res.status(201).json({
            message: "Patient added successfully",
            patient
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};

// 2. Get All Patients
const getPatients = async (req, res) => {
    try {
        const patients = await Patient.find().populate(
            "userId",
            "name email role"
        );

        return res.status(200).json(patients);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// 3. Get Patient By ID
const getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(
            req.params.id
        ).populate("userId", "name email role");

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        return res.status(200).json(patient);

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};

// 4. Update Patient
const updatePatient = async (req, res) => {
    try {
        const {
            name,
            age,
            gender,
            phone,
            email,
            address,
            disease
        } = req.body;

        const patient = await Patient.findByIdAndUpdate(
            req.params.id,
            {
                name,
                age,
                gender,
                phone,
                email: email ? email.toLowerCase().trim() : undefined,
                address,
                disease
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        return res.status(200).json({
            message: "Patient updated successfully",
            patient
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};

// 5. Delete Patient
const deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findByIdAndDelete(
            req.params.id
        );

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        return res.status(200).json({
            message: "Patient deleted successfully"
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};

// 6. Link Patient Record With Login Account
const linkPatientAccount = async (req, res) => {
    try {
        const { email } = req.body;
        const patientId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({
                message: "Invalid patient ID."
            });
        }

        if (!email) {
            return res.status(400).json({
                message: "Please provide the patient's login email."
            });
        }

        const patient = await Patient.findById(patientId);

        if (!patient) {
            return res.status(404).json({
                message: "Patient record not found."
            });
        }

        if (!patient.email) {
            return res.status(400).json({
                message: "Please add and verify the patient's email in the hospital record first."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const patientEmail = patient.email.toLowerCase().trim();

        if (normalizedEmail !== patientEmail) {
            return res.status(400).json({
                message: "The login email does not match the patient's hospital record."
            });
        }

        const user = await User.findOne({
            email: normalizedEmail,
            role: "patient"
        });

        if (!user) {
            return res.status(404).json({
                message: "No patient login account exists with this email."
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "This patient account is inactive."
            });
        }

        if (patient.userId) {
            return res.status(409).json({
                message: "This patient record is already linked to an account."
            });
        }

        const existingLink = await Patient.findOne({
            userId: user._id
        });

        if (existingLink) {
            return res.status(409).json({
                message: "This login account is already linked to another patient record."
            });
        }

        patient.userId = user._id;
        await patient.save();

        return res.status(200).json({
            message: "Patient account linked successfully.",
            patient: {
                id: patient._id,
                name: patient.name,
                email: patient.email,
                userId: patient.userId
            }
        });

    } catch (error) {
        console.error("Patient Account Linking Error:", error);

        return res.status(500).json({
            message: "Unable to link patient account."
        });
    }
};

// 7. Get Logged-in Patient's Own Record
const getMyPatientRecord = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            userId: req.user._id
        });

        if (!patient) {
            return res.status(404).json({
                linked: false,
                message: "Your patient record has not been linked yet. Please contact the hospital."
            });
        }

        return res.status(200).json({
            linked: true,
            patient
        });

    } catch (error) {
        console.error("My Patient Record Error:", error);

        return res.status(500).json({
            message: "Unable to retrieve your patient record."
        });
    }
};

module.exports = {
    addPatient,
    getPatients,
    getPatientById,
    updatePatient,
    deletePatient,
    linkPatientAccount,
    getMyPatientRecord
};
