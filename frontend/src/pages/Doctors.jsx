
import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";

import {
    Plus,
    Trash2,
    RefreshCw,
    Search,
    Stethoscope,
    UserRound,
    Activity,
    IndianRupee,
    Phone,
    Mail,
    CalendarDays,
    Award,
    X,
    Save,
    Clock,
    UserRoundPlus,
    Link as LinkIcon,
    CheckCircle
} from "lucide-react";

const initialForm = {
    name: "",
    specialization: "",
    qualification: "",
    experience: "",
    phone: "",
    email: "",
    availableDays: [],
    consultationFee: ""
};

const weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
];

function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [searchTerm, setSearchTerm] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch Doctors
    const fetchDoctors = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/doctors");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.doctors || response.data.data || [];

            setDoctors(data);

        } catch (error) {
            console.error("Error fetching doctors:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load doctor records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Handle Available Days
    const handleDayChange = (day) => {
        setForm((previous) => ({
            ...previous,
            availableDays: previous.availableDays.includes(day)
                ? previous.availableDays.filter((d) => d !== day)
                : [...previous.availableDays, day]
        }));
    };

    // Register Doctor
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            Number(form.experience) < 0 ||
            Number(form.experience) > 60
        ) {
            setError("Please enter valid years of experience.");
            return;
        }

        if (!/^[0-9]{10}$/.test(form.phone)) {
            setError("Please enter a valid 10-digit phone number.");
            return;
        }

        if (Number(form.consultationFee) < 0) {
            setError("Consultation fee cannot be negative.");
            return;
        }

        try {
            setSubmitting(true);

            await api.post("/doctors", {
                ...form,
                experience: Number(form.experience),
                consultationFee: Number(form.consultationFee)
            });

            setForm(initialForm);
            setShowForm(false);
            setSuccess("Doctor registered successfully!");

            await fetchDoctors();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to register doctor."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Link Doctor Login Account
    const linkDoctorAccount = async (doctor) => {
        const email = window.prompt(
            `Enter the Doctor login email for ${doctor.name}:`,
            doctor.email || ""
        );

        if (email === null) return;

        if (!email.trim()) {
            setError("Please enter the Doctor login email.");
            return;
        }

        try {
            setError("");
            setSuccess("");

            const response = await api.post(
                `/doctors/${doctor._id}/link-account`,
                {
                    email: email.trim()
                }
            );

            setSuccess(
                response.data.message ||
                "Doctor account linked successfully!"
            );

            await fetchDoctors();

        } catch (error) {
            console.error("Link Doctor Account Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to link Doctor account."
            );
        }
    };

    // Delete Doctor
    const deleteDoctor = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this doctor record?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/doctors/${id}`);

            setSuccess("Doctor record deleted successfully.");

            await fetchDoctors();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete doctor."
            );
        }
    };

    // Search Doctors
    const filteredDoctors = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        if (!search) return doctors;

        return doctors.filter((doctor) =>
            [
                doctor.name,
                doctor.specialization,
                doctor.qualification,
                doctor.phone,
                doctor.email
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(search)
                )
        );
    }, [doctors, searchTerm]);

    // Specializations
    const specializations = [
        ...new Set(
            doctors
                .map((doctor) => doctor.specialization)
                .filter(Boolean)
        )
    ];

    const experiencedDoctors = doctors.filter(
        (doctor) => Number(doctor.experience) >= 10
    ).length;

    const averageFee = doctors.length
        ? Math.round(
            doctors.reduce(
                (total, doctor) =>
                    total + Number(doctor.consultationFee || 0),
                0
            ) / doctors.length
        )
        : 0;

    const linkedDoctors = doctors.filter(
        (doctor) => doctor.userId
    ).length;

    return (
        <div className="doctors-page">

            {/* Page Header */}

            <div className="doctors-header">
                <div>
                    <span className="doctors-eyebrow">
                        HOSPITAL MANAGEMENT
                    </span>

                    <h1>Doctors Management</h1>

                    <p>
                        Manage doctor profiles, specializations and availability.
                    </p>
                </div>

                <div className="doctors-header-actions">

                    <button
                        className="doctors-refresh-btn"
                        onClick={fetchDoctors}
                        disabled={loading}
                        type="button"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        className="doctors-add-btn"
                        onClick={() => {
                            setShowForm(!showForm);
                            setError("");
                            setSuccess("");
                        }}
                        type="button"
                    >
                        {showForm ? <X size={18} /> : <Plus size={18} />}
                        {showForm ? "Close Form" : "Add Doctor"}
                    </button>

                </div>
            </div>

            {/* Alerts */}

            {error && (
                <div className="error-message doctors-alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="success-message doctors-alert">
                    {success}
                </div>
            )}

            {/* Statistics */}

            <div className="doctors-stat-grid">

                <div className="doctors-stat-card">
                    <div className="doctors-stat-icon blue">
                        <Stethoscope size={24} />
                    </div>

                    <div>
                        <h2>{doctors.length}</h2>
                        <p>Total Doctors</p>
                    </div>
                </div>

                <div className="doctors-stat-card">
                    <div className="doctors-stat-icon teal">
                        <Activity size={24} />
                    </div>

                    <div>
                        <h2>{specializations.length}</h2>
                        <p>Specializations</p>
                    </div>
                </div>

                <div className="doctors-stat-card">
                    <div className="doctors-stat-icon purple">
                        <Award size={24} />
                    </div>

                    <div>
                        <h2>{experiencedDoctors}</h2>
                        <p>10+ Years Experience</p>
                    </div>
                </div>

                <div className="doctors-stat-card">
                    <div className="doctors-stat-icon green">
                        <IndianRupee size={24} />
                    </div>

                    <div>
                        <h2>₹{averageFee.toLocaleString("en-IN")}</h2>
                        <p>Average Consultation Fee</p>
                    </div>
                </div>

            </div>

            {/* Account Linking Statistics */}

            <div className="doctors-account-summary">
                <div>
                    <LinkIcon size={21} />
                    <span>Doctor Login Accounts</span>
                </div>

                <strong>
                    {linkedDoctors} / {doctors.length} Linked
                </strong>
            </div>

            {/* Specialization Overview */}

            <div className="doctors-specialization-panel">

                <div className="doctors-section-heading">
                    <div>
                        <h2>Specialization Overview</h2>
                        <p>Doctor distribution across departments</p>
                    </div>
                </div>

                {specializations.length === 0 ? (
                    <div className="doctors-empty">
                        No specialization records available.
                    </div>
                ) : (
                    <div className="doctors-specialization-grid">

                        {specializations.map((specialization) => {
                            const count = doctors.filter(
                                (doctor) =>
                                    doctor.specialization === specialization
                            ).length;

                            return (
                                <div
                                    className="specialization-card"
                                    key={specialization}
                                >
                                    <div className="specialization-icon">
                                        <Stethoscope size={21} />
                                    </div>

                                    <div>
                                        <h3>{specialization}</h3>
                                        <p>
                                            {count} {count === 1 ? "Doctor" : "Doctors"}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

            {/* Doctor Registration */}

            {showForm && (
                <div className="doctors-form-card">

                    <div className="doctors-form-heading">
                        <div className="doctors-form-icon">
                            <UserRoundPlus size={23} />
                        </div>

                        <div>
                            <h2>Register New Doctor</h2>
                            <p>
                                Enter professional and contact details.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="doctors-form-grid">

                            <div className="form-group">
                                <label>Doctor Full Name *</label>

                                <input
                                    name="name"
                                    placeholder="Enter doctor name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Specialization *</label>

                                <input
                                    name="specialization"
                                    placeholder="e.g. Cardiology"
                                    value={form.specialization}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Qualification *</label>

                                <input
                                    name="qualification"
                                    placeholder="e.g. MBBS, MD"
                                    value={form.qualification}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Experience (Years) *</label>

                                <input
                                    name="experience"
                                    type="number"
                                    min="0"
                                    max="60"
                                    placeholder="Enter experience"
                                    value={form.experience}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone Number *</label>

                                <input
                                    name="phone"
                                    type="tel"
                                    maxLength="10"
                                    placeholder="10-digit phone number"
                                    value={form.phone}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Email Address</label>

                                <input
                                    name="email"
                                    type="email"
                                    placeholder="doctor@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Consultation Fee (₹) *</label>

                                <input
                                    name="consultationFee"
                                    type="number"
                                    min="0"
                                    placeholder="Enter consultation fee"
                                    value={form.consultationFee}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                        </div>

                        {/* Available Days */}

                        <div className="available-days-section">

                            <label>
                                <CalendarDays size={16} />
                                Available Working Days
                            </label>

                            <div className="available-days-grid">

                                {weekDays.map((day) => (
                                    <label
                                        className={`available-day ${
                                            form.availableDays.includes(day)
                                                ? "selected"
                                                : ""
                                        }`}
                                        key={day}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={form.availableDays.includes(day)}
                                            onChange={() => handleDayChange(day)}
                                        />

                                        {day.slice(0, 3)}
                                    </label>
                                ))}

                            </div>

                        </div>

                        <div className="doctors-form-actions">

                            <button
                                type="button"
                                className="doctors-cancel-btn"
                                onClick={() => {
                                    setShowForm(false);
                                    setForm(initialForm);
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="doctors-submit-btn"
                                disabled={submitting}
                            >
                                <Save size={17} />

                                {submitting
                                    ? "Registering..."
                                    : "Register Doctor"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Doctor Records */}

            <div className="doctors-records-card">

                <div className="doctors-records-header">

                    <div>
                        <h2>Doctor Directory</h2>
                        <p>
                            Showing {filteredDoctors.length} of {doctors.length} doctors
                        </p>
                    </div>

                    <div className="doctors-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search doctor, specialization..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                aria-label="Clear search"
                                type="button"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                </div>

                <div className="doctors-table-wrapper">

                    <table className="doctors-table">

                        <thead>
                            <tr>
                                <th>Doctor</th>
                                <th>Specialization</th>
                                <th>Qualification</th>
                                <th>Experience</th>
                                <th>Contact</th>
                                <th>Consultation Fee</th>
                                <th>Account / Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="doctors-empty">
                                        Loading doctor records...
                                    </td>
                                </tr>
                            ) : filteredDoctors.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="doctors-empty">
                                        {searchTerm
                                            ? "No matching doctors found."
                                            : "No doctor records available. Register your first doctor."}
                                    </td>
                                </tr>
                            ) : (
                                filteredDoctors.map((doctor) => (
                                    <tr key={doctor._id}>

                                        <td>
                                            <div className="doctor-table-profile">

                                                <div className="doctor-table-avatar">
                                                    <Stethoscope size={19} />
                                                </div>

                                                <div>
                                                    <strong>{doctor.name}</strong>
                                                    <span>
                                                        ID: {doctor._id?.slice(-6).toUpperCase()}
                                                    </span>
                                                </div>

                                            </div>
                                        </td>

                                        <td>
                                            <span className="doctor-specialization-badge">
                                                {doctor.specialization}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="doctor-qualification">
                                                {doctor.qualification}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="doctor-experience">
                                                <Award size={15} />
                                                {doctor.experience} Years
                                            </div>
                                        </td>

                                        <td>
                                            <div className="doctor-contact">

                                                <span>
                                                    <Phone size={13} />
                                                    {doctor.phone}
                                                </span>

                                                {doctor.email && (
                                                    <span>
                                                        <Mail size={13} />
                                                        {doctor.email}
                                                    </span>
                                                )}

                                            </div>
                                        </td>

                                        <td>
                                            <strong className="doctor-fee">
                                                ₹{Number(
                                                    doctor.consultationFee || 0
                                                ).toLocaleString("en-IN")}
                                            </strong>
                                        </td>

                                        <td>
                                            <div className="doctor-account-actions">

                                                {doctor.userId ? (
                                                    <span className="doctor-linked-status">
                                                        <CheckCircle size={15} />
                                                        Account Linked
                                                    </span>
                                                ) : (
                                                    <button
                                                        className="doctors-add-btn"
                                                        onClick={() =>
                                                            linkDoctorAccount(doctor)
                                                        }
                                                        type="button"
                                                    >
                                                        <UserRoundPlus size={15} />
                                                        Link Account
                                                    </button>
                                                )}

                                                <button
                                                    className="doctor-delete-btn"
                                                    onClick={() =>
                                                        deleteDoctor(doctor._id)
                                                    }
                                                    title="Delete doctor"
                                                    type="button"
                                                >
                                                    <Trash2 size={16} />
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>
                    </table>

                </div>

            </div>

            {/* Doctor Availability */}

            <div className="doctors-availability-panel">

                <div className="doctors-section-heading">
                    <div>
                        <h2>Doctor Availability</h2>
                        <p>Working days registered for each doctor</p>
                    </div>
                </div>

                {doctors.length === 0 ? (
                    <div className="doctors-empty">
                        No doctor availability records.
                    </div>
                ) : (
                    <div className="doctor-availability-list">

                        {doctors.map((doctor) => (
                            <div
                                className="doctor-availability-item"
                                key={doctor._id}
                            >
                                <div className="availability-doctor">
                                    <div className="availability-avatar">
                                        <UserRound size={18} />
                                    </div>

                                    <div>
                                        <h4>{doctor.name}</h4>
                                        <p>{doctor.specialization}</p>
                                    </div>
                                </div>

                                <div className="availability-days">
                                    <Clock size={15} />

                                    {doctor.availableDays?.length > 0
                                        ? doctor.availableDays.join(", ")
                                        : "Not specified"}
                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </div>

            <div className="doctors-footer">
                Hospital Management System · Doctor Directory
            </div>

        </div>
    );
}

export default Doctors;
