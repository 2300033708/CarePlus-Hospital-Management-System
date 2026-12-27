
import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";

import {
    Plus,
    Trash2,
    RefreshCw,
    Search,
    Users,
    UserRound,
    UserRoundCheck,
    UserRoundPlus,
    Phone,
    Mail,
    MapPin,
    Activity,
    X,
    Save,
    Link2,
    CheckCircle,
    ShieldCheck
} from "lucide-react";

const initialForm = {
    name: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    disease: ""
};

function Patients() {
    const [patients, setPatients] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Account linking states
    const [linkingPatientId, setLinkingPatientId] = useState(null);
    const [linkEmail, setLinkEmail] = useState("");
    const [linking, setLinking] = useState(false);

    const loggedInUser = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    const isAdmin = loggedInUser?.role === "admin";

    // Fetch Patients
    const fetchPatients = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/patients");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.patients || response.data.data || [];

            setPatients(data);

        } catch (error) {
            console.error("Error fetching patients:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load patient records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    // Handle Registration Form
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Register Patient
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (Number(form.age) <= 0 || Number(form.age) > 120) {
            setError("Please enter a valid patient age.");
            return;
        }

        if (!/^[0-9]{10}$/.test(form.phone)) {
            setError("Please enter a valid 10-digit phone number.");
            return;
        }

        try {
            setSubmitting(true);

            await api.post("/patients", {
                ...form,
                age: Number(form.age)
            });

            setForm(initialForm);
            setShowForm(false);

            setSuccess("Patient registered successfully!");

            await fetchPatients();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to register patient."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete Patient
    const deletePatient = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this patient record?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/patients/${id}`);

            setSuccess("Patient record deleted successfully.");

            await fetchPatients();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete patient."
            );
        }
    };

    // Open Account Linking Form
    const openLinkForm = (patient) => {
        setLinkingPatientId(patient._id);
        setLinkEmail(patient.email || "");
        setError("");
        setSuccess("");
    };

    // Cancel Account Linking
    const cancelLinkForm = () => {
        setLinkingPatientId(null);
        setLinkEmail("");
    };

    // Link Patient Record to Login Account
    const handleLinkAccount = async (e, patient) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!linkEmail.trim()) {
            setError("Please enter the patient's login email.");
            return;
        }

        const confirmed = window.confirm(
            "Have you independently verified this patient's identity? " +
            "The login email must match the hospital record."
        );

        if (!confirmed) return;

        try {
            setLinking(true);

            const response = await api.post(
                `/patients/${patient._id}/link-account`,
                {
                    email: linkEmail.trim().toLowerCase()
                }
            );

            setSuccess(
                response.data.message ||
                "Patient account linked successfully."
            );

            cancelLinkForm();

            await fetchPatients();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to link patient account."
            );
        } finally {
            setLinking(false);
        }
    };

    // Search Patients
    const filteredPatients = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        if (!search) return patients;

        return patients.filter((patient) =>
            [
                patient.name,
                patient.phone,
                patient.email,
                patient.disease,
                patient.gender
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(search)
                )
        );
    }, [patients, searchTerm]);

    // Statistics
    const malePatients = patients.filter(
        (patient) => patient.gender?.toLowerCase() === "male"
    ).length;

    const femalePatients = patients.filter(
        (patient) => patient.gender?.toLowerCase() === "female"
    ).length;

    const linkedPatients = patients.filter(
        (patient) => patient.userId
    ).length;

    return (
        <div className="patients-page">

            {/* Page Header */}

            <div className="patients-header">
                <div>
                    <span className="patients-eyebrow">
                        HOSPITAL MANAGEMENT
                    </span>

                    <h1>Patients Management</h1>

                    <p>
                        Register patients and manage their medical records.
                    </p>
                </div>

                <div className="patients-header-actions">

                    <button
                        className="patients-refresh-btn"
                        onClick={fetchPatients}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        className="patients-add-btn"
                        onClick={() => {
                            setShowForm(!showForm);
                            setError("");
                            setSuccess("");
                        }}
                    >
                        {showForm ? <X size={18} /> : <Plus size={18} />}

                        {showForm ? "Close Form" : "Add Patient"}
                    </button>

                </div>
            </div>

            {/* Alerts */}

            {error && (
                <div className="patients-alert error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="patients-alert success-message">
                    {success}
                </div>
            )}

            {/* Statistics */}

            <div className="patients-stat-grid">

                <div className="patients-stat-card">
                    <div className="patients-stat-icon blue">
                        <Users size={24} />
                    </div>

                    <div>
                        <h2>{patients.length}</h2>
                        <p>Total Patients</p>
                    </div>
                </div>

                <div className="patients-stat-card">
                    <div className="patients-stat-icon teal">
                        <UserRound size={24} />
                    </div>

                    <div>
                        <h2>{malePatients}</h2>
                        <p>Male Patients</p>
                    </div>
                </div>

                <div className="patients-stat-card">
                    <div className="patients-stat-icon purple">
                        <UserRoundCheck size={24} />
                    </div>

                    <div>
                        <h2>{femalePatients}</h2>
                        <p>Female Patients</p>
                    </div>
                </div>

                <div className="patients-stat-card">
                    <div className="patients-stat-icon green">
                        <Activity size={24} />
                    </div>

                    <div>
                        <h2>
                            {patients.filter((p) => p.disease).length}
                        </h2>
                        <p>Reported Health Issues</p>
                    </div>
                </div>

            </div>

            {/* Account Linking Statistics */}

            {isAdmin && (
                <div className="patients-link-summary">
                    <div className="patients-link-summary-icon">
                        <ShieldCheck size={23} />
                    </div>

                    <div>
                        <h3>Patient Account Connections</h3>
                        <p>
                            {linkedPatients} of {patients.length} patient
                            records linked to login accounts.
                        </p>
                    </div>

                    <span>
                        {patients.length - linkedPatients} Pending
                    </span>
                </div>
            )}

            {/* Registration Form */}

            {showForm && (
                <div className="patients-form-card">

                    <div className="patients-form-heading">
                        <div className="patients-form-icon">
                            <UserRoundPlus size={23} />
                        </div>

                        <div>
                            <h2>Register New Patient</h2>
                            <p>
                                Enter the patient's personal and medical details.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="patients-form-grid">

                            <div className="form-group">
                                <label>Patient Full Name *</label>

                                <input
                                    name="name"
                                    placeholder="Enter patient name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Age *</label>

                                <input
                                    name="age"
                                    type="number"
                                    min="1"
                                    max="120"
                                    placeholder="Enter age"
                                    value={form.age}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Gender *</label>

                                <select
                                    name="gender"
                                    value={form.gender}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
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
                                    placeholder="patient@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Health Issue / Disease</label>

                                <input
                                    name="disease"
                                    placeholder="Enter health issue"
                                    value={form.disease}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group full-width">
                                <label>Residential Address</label>

                                <textarea
                                    name="address"
                                    placeholder="Enter patient address"
                                    value={form.address}
                                    onChange={handleChange}
                                    rows="3"
                                />
                            </div>

                        </div>

                        <div className="patients-form-actions">

                            <button
                                type="button"
                                className="patients-cancel-btn"
                                onClick={() => {
                                    setShowForm(false);
                                    setForm(initialForm);
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="patients-submit-btn"
                                disabled={submitting}
                            >
                                <Save size={17} />

                                {submitting
                                    ? "Registering..."
                                    : "Register Patient"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Patient Records */}

            <div className="patients-records-card">

                <div className="patients-records-header">
                    <div>
                        <h2>Patient Records</h2>

                        <p>
                            Showing {filteredPatients.length} of {patients.length} patients
                        </p>
                    </div>

                    <div className="patients-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search name, phone, disease..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                aria-label="Clear search"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="patients-table-wrapper">

                    <table className="patients-table">

                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Age / Gender</th>
                                <th>Contact</th>
                                <th>Health Issue</th>
                                <th>Address</th>

                                {isAdmin && (
                                    <th>Account Status</th>
                                )}

                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={isAdmin ? 7 : 6}
                                        className="patients-empty"
                                    >
                                        Loading patient records...
                                    </td>
                                </tr>
                            ) : filteredPatients.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={isAdmin ? 7 : 6}
                                        className="patients-empty"
                                    >
                                        {searchTerm
                                            ? "No matching patients found."
                                            : "No patient records available. Register your first patient."}
                                    </td>
                                </tr>
                            ) : (
                                filteredPatients.map((patient) => (

                                    <React.Fragment key={patient._id}>

                                        <tr>

                                            <td>
                                                <div className="patient-table-profile">

                                                    <div className="patient-table-avatar">
                                                        <UserRound size={19} />
                                                    </div>

                                                    <div>
                                                        <strong>{patient.name}</strong>

                                                        <span>
                                                            Patient ID: {patient._id?.slice(-6).toUpperCase()}
                                                        </span>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <div className="patient-table-details">
                                                    <strong>{patient.age} years</strong>
                                                    <span>{patient.gender}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="patient-contact">

                                                    <span>
                                                        <Phone size={13} />
                                                        {patient.phone}
                                                    </span>

                                                    {patient.email && (
                                                        <span>
                                                            <Mail size={13} />
                                                            {patient.email}
                                                        </span>
                                                    )}

                                                </div>
                                            </td>

                                            <td>
                                                <span className="patient-disease-badge">
                                                    {patient.disease || "Not specified"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="patient-address">
                                                    {patient.address ? (
                                                        <>
                                                            <MapPin size={13} />
                                                            {patient.address}
                                                        </>
                                                    ) : "-"}
                                                </span>
                                            </td>

                                            {isAdmin && (
                                                <td>
                                                    {patient.userId ? (
                                                        <span className="patient-account-linked">
                                                            <CheckCircle size={14} />
                                                            Linked
                                                        </span>
                                                    ) : (
                                                        <span className="patient-account-pending">
                                                            <X size={14} />
                                                            Not Linked
                                                        </span>
                                                    )}
                                                </td>
                                            )}

                                            <td>
                                                <div className="patient-action-buttons">

                                                    {isAdmin && !patient.userId && (
                                                        <button
                                                            className="patient-link-btn"
                                                            onClick={() =>
                                                                openLinkForm(patient)
                                                            }
                                                            title="Link patient login account"
                                                        >
                                                            <Link2 size={15} />
                                                            Link Account
                                                        </button>
                                                    )}

                                                    <button
                                                        className="patient-delete-btn"
                                                        onClick={() =>
                                                            deletePatient(patient._id)
                                                        }
                                                        title="Delete patient"
                                                    >
                                                        <Trash2 size={16} />
                                                        Delete
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                        {/* Account Linking Form */}

                                        {isAdmin &&
                                            linkingPatientId === patient._id && (
                                                <tr>
                                                    <td
                                                        colSpan="7"
                                                        className="patient-link-form-cell"
                                                    >

                                                        <form
                                                            className="patient-link-form"
                                                            onSubmit={(e) =>
                                                                handleLinkAccount(e, patient)
                                                            }
                                                        >

                                                            <div className="patient-link-form-heading">
                                                                <Link2 size={21} />

                                                                <div>
                                                                    <h3>
                                                                        Link Login Account
                                                                    </h3>

                                                                    <p>
                                                                        Patient: {patient.name}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="patient-link-form-content">

                                                                <div className="form-group">
                                                                    <label>
                                                                        Patient Login Email *
                                                                    </label>

                                                                    <input
                                                                        type="email"
                                                                        value={linkEmail}
                                                                        onChange={(e) =>
                                                                            setLinkEmail(e.target.value)
                                                                        }
                                                                        placeholder="Enter registered login email"
                                                                        required
                                                                    />
                                                                </div>

                                                                <div className="patient-link-form-actions">

                                                                    <button
                                                                        type="button"
                                                                        className="patients-cancel-btn"
                                                                        onClick={cancelLinkForm}
                                                                        disabled={linking}
                                                                    >
                                                                        Cancel
                                                                    </button>

                                                                    <button
                                                                        type="submit"
                                                                        className="patient-link-confirm-btn"
                                                                        disabled={linking}
                                                                    >
                                                                        <Link2 size={16} />

                                                                        {linking
                                                                            ? "Linking..."
                                                                            : "Confirm Link"}
                                                                    </button>

                                                                </div>

                                                            </div>

                                                            <div className="patient-link-warning">
                                                                <ShieldCheck size={17} />

                                                                <p>
                                                                    Confirm the patient's identity
                                                                    independently before linking.
                                                                    The login email must match the
                                                                    hospital record.
                                                                </p>
                                                            </div>

                                                        </form>

                                                    </td>
                                                </tr>
                                            )}

                                    </React.Fragment>

                                ))
                            )}

                        </tbody>
                    </table>

                </div>

            </div>

            <div className="patients-footer">
                Hospital Management System · Patient Records
            </div>

        </div>
    );
}

export default Patients;
