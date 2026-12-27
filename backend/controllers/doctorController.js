
const mongoose = require("mongoose");

const Doctor = require("../models/Doctor");
const User = require("../models/User");

// Allowed doctor fields
const getDoctorFields = (body) => {
    const fields = [
        "name",
        "specialization",
        "qualification",
        "experience",
        "phone",
        "email",
        "availableDays",
        "consultationFee"
    ];

    const data = {};

    fields.forEach((field) => {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    });

    return data;
};


// 1. Add New Doctor
const addDoctor = async (req, res) => {
    try {
        const doctor = new Doctor(getDoctorFields(req.body));
        await doctor.save();

        res.status(201).json({
            message: "Doctor added successfully",
            doctor
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 2. Get All Doctors
const getDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find().sort({ createdAt: -1 });

        res.status(200).json(doctors);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 3. Get Doctor By ID
const getDoctorById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid doctor ID"
            });
        }

        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.status(200).json(doctor);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 4. Update Doctor
const updateDoctor = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid doctor ID"
            });
        }

        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            getDoctorFields(req.body),
            {
                new: true,
                runValidators: true
            }
        );

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.status(200).json({
            message: "Doctor updated successfully",
            doctor
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 5. Delete Doctor
const deleteDoctor = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid doctor ID"
            });
        }

        const doctor = await Doctor.findByIdAndDelete(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.status(200).json({
            message: "Doctor deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 6. Link Doctor Record With Doctor Login Account
const linkDoctorAccount = async (req, res) => {
    try {
        const { email } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid doctor ID"
            });
        }

        if (!email || !email.trim()) {
            return res.status(400).json({
                message: "Please provide the doctor's login email."
            });
        }

        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor record not found."
            });
        }

        // Doctor record must have a matching email
        if (
            !doctor.email ||
            doctor.email.trim().toLowerCase() !== email.trim().toLowerCase()
        ) {
            return res.status(400).json({
                message: "The login email must match the email registered in the doctor record."
            });
        }

        // Find the Doctor login account
        const user = await User.findOne({
            email: email.trim().toLowerCase(),
            role: "doctor"
        });

        if (!user) {
            return res.status(404).json({
                message: "No Doctor login account found with this email."
            });
        }

        if (user.isActive === false) {
            return res.status(400).json({
                message: "This Doctor account is inactive."
            });
        }

        // Prevent linking one account to multiple doctor records
        const existingLink = await Doctor.findOne({
            userId: user._id,
            _id: { $ne: doctor._id }
        });

        if (existingLink) {
            return res.status(409).json({
                message: "This Doctor login account is already linked to another doctor record."
            });
        }

        // Prevent replacing an existing account link
        if (
            doctor.userId &&
            doctor.userId.toString() !== user._id.toString()
        ) {
            return res.status(409).json({
                message: "This doctor record is already linked to another account."
            });
        }

        doctor.userId = user._id;
        await doctor.save();

        res.status(200).json({
            message: "Doctor account linked successfully.",
            doctor: {
                _id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                userId: doctor.userId
            }
        });

    } catch (error) {
        console.error("Link doctor account error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    addDoctor,
    getDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor,
    linkDoctorAccount
};
