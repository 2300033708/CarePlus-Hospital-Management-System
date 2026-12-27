
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected.");

        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;
        const phone = process.env.ADMIN_PHONE || "";

        if (!name || !email || !password) {
            throw new Error(
                "Please configure ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in your .env file."
            );
        }

        if (password.length < 8) {
            throw new Error(
                "Admin password must contain at least 8 characters."
            );
        }

        const existingAdmin = await User.findOne({
            email,
            role: "admin"
        });

        if (existingAdmin) {
            console.log("An Admin account already exists with this email.");
            return;
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error(
                "This email is already registered with another account. Use a different email."
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: "admin",
            isActive: true
        });

        console.log("Admin account created successfully!");
        console.log("Name:", admin.name);
        console.log("Email:", admin.email);
        console.log("Role:", admin.role);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.connection.close();
    }
};

createAdmin();
