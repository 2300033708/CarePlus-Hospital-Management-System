
const User = require("../models/User");
const Patient = require("../models/Patient");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "Please provide all required fields."
            });
        }

        const allowedRoles = ["doctor", "receptionist", "patient"];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: "Invalid registration role. Admin registration is restricted."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        if (phone && !/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                message: "Please provide a valid 10-digit phone number."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
            phone: phone || ""
        });

        return res.status(201).json({
            message: role === "patient"
                ? "Registration successful! Your patient record must be verified by the hospital."
                : "Registration successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
            },
            patientRecordStatus: role === "patient"
                ? "Pending verification"
                : null
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            message: "Registration failed."
        });
    }
};


// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({
                message: "Please provide email, password and role."
            });
        }

        const allowedRoles = [
            "admin",
            "doctor",
            "receptionist",
            "patient"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: "Invalid user role."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
            role
        });

        if (!user) {
            return res.status(401).json({
                message: "No account found for this email and selected role."
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "Your account is inactive. Please contact the administrator."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Incorrect password."
            });
        }

        // Check whether a patient account has been
        // securely linked by the hospital.
        let patientRecordLinked = null;

        if (user.role === "patient") {
            const patientRecord = await Patient.findOne({
                userId: user._id
            }).select("_id");

            patientRecordLinked = Boolean(patientRecord);
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                patientRecordLinked
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            message: "Login failed."
        });
    }
};


module.exports = {
    registerUser,
    loginUser
};
