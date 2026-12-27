
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
    Hospital,
    Mail,
    Lock,
    ShieldCheck,
    Stethoscope,
    ClipboardList,
    UserRound,
    Users
} from "lucide-react";

import api from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        role: "admin"
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email: formData.email,
                password: formData.password,
                role: formData.role
            });

            const { token, user } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            if (user.role === "patient") {
                navigate("/patient-dashboard");
            } else {
                navigate("/");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    const roles = [
        { value: "admin", label: "Admin", icon: <ShieldCheck size={20} /> },
        { value: "doctor", label: "Doctor", icon: <Stethoscope size={20} /> },
        { value: "receptionist", label: "Receptionist", icon: <ClipboardList size={20} /> },
        { value: "patient", label: "Patient", icon: <UserRound size={20} /> }
    ];

    return (
        <div className="auth-page">
            <div className="auth-container login-container">

                <div className="auth-header">
                    <div className="auth-logo">
                        <Hospital size={34} />
                    </div>

                    <h1 className="auth-heading">
                        Welcome Back
                    </h1>

                    <p>
                        Sign in to your Hospital Management System
                    </p>
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form className="auth-form" onSubmit={handleLogin}>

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
                        <label>Password</label>

                        <div className="auth-input-wrapper">
                            <Lock size={19} />

                            <input
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label>Select Your Role</label>

                        <div className="auth-role-selector">
                            {roles.map((role) => (
                                <button
                                    key={role.value}
                                    type="button"
                                    className={`role-option ${
                                        formData.role === role.value
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() => {
                                        setFormData({
                                            ...formData,
                                            role: role.value
                                        });
                                    }}
                                >
                                    {role.icon}
                                    <span>{role.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Signing In..." : "Sign In"}
                    </button>

                </form>

                <div className="auth-footer">
                    <p>
                        Don't have an account?{" "}
                        <Link to="/register">
                            Register Here
                        </Link>
                    </p>
                </div>

                <div className="auth-security-note">
                    <ShieldCheck size={17} />
                    <span>Your information is protected</span>
                </div>

            </div>
        </div>
    );
}

export default Login;
