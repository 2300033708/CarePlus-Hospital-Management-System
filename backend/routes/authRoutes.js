const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

// Create account
router.post("/register", registerUser);

// Login account
router.post("/login", loginUser);

module.exports = router;