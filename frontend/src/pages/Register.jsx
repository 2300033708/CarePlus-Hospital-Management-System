
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Hospital,
    User,
    Mail,
    Phone,
    Lock,
    UserRound,
    ShieldCheck
} from "lucide-react";

import api from "../services/api";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        role: "patient"
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (formData.name.trim().length < 2) {
            setError("Please enter a valid name.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(formData.phone)) {
            setError("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/auth/register", {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone,
                password: formData.password,
                role: formData.role
            });

            setSuccess("Registration successful! Redirecting to login...");

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container register-container">

                <div className="auth-header">
                    <div className="auth-logo">
                        <Hospital size={34} />
                    </div>

                    <h1 className="auth-heading">
                        Create Your Account
                    </h1>

                    <p>
                        Register with our Hospital Management System
                    </p>
                </div>

                {error && (
                    <div className="auth-error">{error}</div>
                )}

                {success && (
                    <div className="auth-success">{success}</div>
                )}

                <form className="auth-form" onSubmit={handleRegister}>

                    <div className="auth-field">
                        <label>Full Name</label>

                        <div className="auth-input-wrapper">
                            <User size={19} />
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label>Email Address</label>

                        <div className="auth-input-wrapper">
                            <Mail size={19} />
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label>Phone Number</label>

                        <div className="auth-input-wrapper">
                            <Phone size={19} />
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter 10-digit mobile number"
                                value={formData.phone}
                                onChange={handleChange}
                                maxLength={10}
                                required
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label>Account Role</label>

                        <div className="auth-input-wrapper">
                            <UserRound size={19} />

                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                            >
                                <option value="patient">Patient</option>
                                <option value="doctor">Doctor</option>
                                <option value="receptionist">Receptionist</option>
                            </select>
                        </div>

                        <small className="auth-helper-text">
                            Admin accounts are created separately for security.
                        </small>
                    </div>

                    <div className="auth-field">
                        <label>Password</label>

                        <div className="auth-input-wrapper">
                            <Lock size={19} />
                            <input
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label>Confirm Password</label>

                        <div className="auth-input-wrapper">
                            <Lock size={19} />
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <div className="auth-footer">
                    <p>
                        Already have an account?{" "}
                        <Link to="/login">Sign In</Link>
                    </p>
                </div>

                <div className="auth-security-note">
                    <ShieldCheck size={17} />
                    <span>Your account information is protected</span>
                </div>

            </div>
        </div>
    );
}

export default Register;
