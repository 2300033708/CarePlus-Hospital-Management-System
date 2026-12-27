
import React, { useEffect, useMemo, useState } from "react";
import api from "../services/api";

import {
    Plus,
    Trash2,
    RefreshCw,
    Search,
    CalendarDays,
    Clock,
    CheckCircle,
    XCircle,
    ClipboardList,
    Stethoscope,
    UserRound,
    X,
    Save,
    Filter,
    Edit3,
    AlertCircle
} from "lucide-react";

const initialForm = {
    patientId: "",
    doctorId: "",
    appointmentDate: "",
    appointmentTime: "",
    reason: "",
    status: "Booked"
};

const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

function getTodayDate() {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
}

function getWeekdayFromDate(dateString) {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-").map(Number);

    if (!year || !month || !day) return "";

    return weekdays[new Date(year, month - 1, day).getDay()];
}

function isDoctorAvailable(doctor, dateString) {
    if (!doctor || !dateString) return false;

    const availableDays = doctor.availableDays || [];
    const selectedDay = getWeekdayFromDate(dateString);

    return availableDays.includes(selectedDay);
}

function formatDate(date) {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Invalid date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function getDateInputValue(date) {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return [
        parsedDate.getFullYear(),
        String(parsedDate.getMonth() + 1).padStart(2, "0"),
        String(parsedDate.getDate()).padStart(2, "0")
    ].join("-");
}

function getList(data, key) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data)) return data.data;
    return [];
}

function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [form, setForm] = useState(initialForm);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        user = null;
    }

    const role = user?.role || "";

    const isAdmin = role === "admin";
    const isReceptionist = role === "receptionist";
    const isDoctor = role === "doctor";
    const isPatient = role === "patient";

    const canManageAppointments = isAdmin || isReceptionist;
    const canBookAppointments = canManageAppointments || isPatient;

    const selectedDoctor = useMemo(() => {
        return doctors.find(
            (doctor) => doctor._id === form.doctorId
        ) || null;
    }, [doctors, form.doctorId]);

    const doctorAvailableDays = selectedDoctor?.availableDays || [];

    const fetchAllData = async () => {
        try {
            setLoading(true);
            setError("");

            const requests = [
                api.get("/appointments"),
                api.get("/doctors")
            ];

            if (canManageAppointments) {
                requests.push(api.get("/patients"));
            }

            const responses = await Promise.all(requests);

            const appointmentList = getList(
                responses[0].data,
                "appointments"
            );

            const doctorList = getList(
                responses[1].data,
                "doctors"
            );

            const patientList = canManageAppointments
                ? getList(responses[2].data, "patients")
                : [];

            setAppointments(appointmentList);
            setDoctors(doctorList);
            setPatients(patientList);

        } catch (error) {
            console.error("Appointment loading error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load appointment information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "doctorId") {
            setForm((previous) => ({
                ...previous,
                doctorId: value,
                appointmentDate: ""
            }));

            setError("");
            setSuccess("");
            return;
        }

        if (name === "appointmentDate") {
            if (value && value < getTodayDate()) {
                setError("Please select today or a future date.");
                return;
            }

            const doctor = doctors.find(
                (item) => item._id === form.doctorId
            );

            if (value && doctor) {
                if (!isDoctorAvailable(doctor, value)) {
                    const selectedDay = getWeekdayFromDate(value);

                    setError(
                        `This doctor is not available on ${selectedDay}. Please select another date.`
                    );

                    setForm((previous) => ({
                        ...previous,
                        appointmentDate: ""
                    }));

                    return;
                }
            }

            setError("");

            setForm((previous) => ({
                ...previous,
                appointmentDate: value
            }));

            return;
        }

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setShowForm(false);
        setError("");
    };

    const openAddForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.doctorId) {
            setError("Please select a doctor.");
            return;
        }

        if (!form.appointmentDate || !form.appointmentTime) {
            setError("Please select an appointment date and time.");
            return;
        }

        if (form.appointmentDate < getTodayDate()) {
            setError("Please select today or a future appointment date.");
            return;
        }

        const doctor = doctors.find(
            (item) => item._id === form.doctorId
        );

        if (!doctor) {
            setError("Selected doctor was not found.");
            return;
        }

        if (!isDoctorAvailable(doctor, form.appointmentDate)) {
            const selectedDay = getWeekdayFromDate(
                form.appointmentDate
            );

            setError(
                `The selected doctor is not available on ${selectedDay}.`
            );

            return;
        }

        if (!form.reason.trim()) {
            setError("Please enter the reason for the appointment.");
            return;
        }

        if (canManageAppointments && !form.patientId && !editingId) {
            setError("Please select a patient.");
            return;
        }

        try {
            setSubmitting(true);

            if (editingId) {
                const appointmentData = {
                    appointmentDate: form.appointmentDate,
                    appointmentTime: form.appointmentTime,
                    reason: form.reason.trim(),
                    status: form.status
                };

                await api.put(
                    `/appointments/${editingId}`,
                    appointmentData
                );

                setSuccess("Appointment updated successfully!");

            } else {
                const appointmentData = {
                    doctorId: form.doctorId,
                    appointmentDate: form.appointmentDate,
                    appointmentTime: form.appointmentTime,
                    reason: form.reason.trim()
                };

                if (canManageAppointments) {
                    appointmentData.patientId = form.patientId;
                }

                await api.post("/appointments", appointmentData);

                setSuccess("Appointment booked successfully!");
            }

            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);

            await fetchAllData();

        } catch (error) {
            console.error("Appointment save error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to save appointment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const editAppointment = (appointment) => {
        if (!canManageAppointments) return;

        const appointmentPatientId =
            appointment.patientId?._id || appointment.patientId;

        const appointmentDoctorId =
            appointment.doctorId?._id || appointment.doctorId;

        const matchingPatient = patients.find(
            (patient) =>
                patient._id === appointmentPatientId ||
                patient.name === appointment.patientName
        );

        const matchingDoctor = doctors.find(
            (doctor) =>
                doctor._id === appointmentDoctorId ||
                doctor.name === appointment.doctorName
        );

        setForm({
            patientId: matchingPatient?._id || "",
            doctorId: matchingDoctor?._id || "",
            appointmentDate: getDateInputValue(
                appointment.appointmentDate
            ),
            appointmentTime: appointment.appointmentTime || "",
            reason: appointment.reason || "",
            status: appointment.status || "Booked"
        });

        setEditingId(appointment._id);
        setShowForm(true);
        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const updateStatus = async (id, status) => {
        if (!canManageAppointments) return;

        const confirmed = window.confirm(
            `Are you sure you want to change this appointment status to ${status}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.put(`/appointments/${id}`, { status });

            setSuccess(`Appointment marked as ${status}.`);

            await fetchAllData();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update appointment status."
            );
        }
    };

    const deleteAppointment = async (id) => {
        if (!isAdmin) return;

        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this appointment?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/appointments/${id}`);

            setSuccess("Appointment deleted successfully.");

            await fetchAllData();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete appointment."
            );
        }
    };

    // Statistics

    const totalAppointments = appointments.length;

    const bookedCount = appointments.filter(
        (item) => item.status === "Booked"
    ).length;

    const completedCount = appointments.filter(
        (item) => item.status === "Completed"
    ).length;

    const cancelledCount = appointments.filter(
        (item) => item.status === "Cancelled"
    ).length;

    const todayCount = appointments.filter((item) => {
        if (!item.appointmentDate) return false;

        return (
            getDateInputValue(item.appointmentDate) === getTodayDate()
        );
    }).length;

    // Search, status and date filters

    const filteredAppointments = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return appointments.filter((appointment) => {
            const matchesSearch = [
                appointment.patientName,
                appointment.doctorName,
                appointment.reason
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(search)
                );

            const matchesStatus =
                statusFilter === "All" ||
                appointment.status === statusFilter;

            const matchesDate =
                !dateFilter ||
                getDateInputValue(appointment.appointmentDate) === dateFilter;

            return matchesSearch && matchesStatus && matchesDate;
        });
    }, [
        appointments,
        searchTerm,
        statusFilter,
        dateFilter
    ]);

    return (
        <div className="appointments-page">

            <div className="appointments-header">

                <div>
                    <span className="appointments-eyebrow">
                        HOSPITAL MANAGEMENT
                    </span>

                    <h1>
                        {isPatient
                            ? "My Appointments"
                            : isDoctor
                                ? "My Patient Appointments"
                                : "Appointments Management"}
                    </h1>

                    <p>
                        {isPatient
                            ? "Book appointments and view your appointment history."
                            : isDoctor
                                ? "View your assigned patient appointments."
                                : "Schedule, track and manage patient appointments."}
                    </p>
                </div>

                <div className="appointments-header-actions">

                    <button
                        className="appointments-refresh-btn"
                        onClick={fetchAllData}
                        disabled={loading}
                        type="button"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    {canBookAppointments && (
                        <button
                            className="appointments-add-btn"
                            onClick={showForm ? resetForm : openAddForm}
                            type="button"
                        >
                            {showForm ? <X size={18} /> : <Plus size={18} />}

                            {showForm
                                ? "Close Form"
                                : isPatient
                                    ? "Book Appointment"
                                    : "New Appointment"}
                        </button>
                    )}

                </div>

            </div>

            {error && (
                <div className="appointments-alert error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="appointments-alert success">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            {/* Statistics */}

            <div className="appointments-stat-grid">

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon blue">
                        <ClipboardList size={23} />
                    </div>

                    <div>
                        <h2>{totalAppointments}</h2>
                        <p>Total Appointments</p>
                    </div>
                </div>

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon orange">
                        <Clock size={23} />
                    </div>

                    <div>
                        <h2>{bookedCount}</h2>
                        <p>Booked</p>
                    </div>
                </div>

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon green">
                        <CheckCircle size={23} />
                    </div>

                    <div>
                        <h2>{completedCount}</h2>
                        <p>Completed</p>
                    </div>
                </div>

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon red">
                        <XCircle size={23} />
                    </div>

                    <div>
                        <h2>{cancelledCount}</h2>
                        <p>Cancelled</p>
                    </div>
                </div>

            </div>

            {/* Today's appointments */}

            <div className="appointments-today-banner">

                <div className="appointments-today-icon">
                    <CalendarDays size={23} />
                </div>

                <div>
                    <span>Today's Appointments</span>
                    <h2>{todayCount}</h2>
                </div>

                <div className="appointments-today-note">
                    Appointments scheduled for today
                </div>

            </div>

            {/* Add / Edit Form */}

            {showForm && canBookAppointments && (
                <div className="appointments-form-card">

                    <div className="appointments-form-heading">

                        <div className="appointments-form-icon">
                            {editingId
                                ? <Edit3 size={22} />
                                : <CalendarDays size={22} />}
                        </div>

                        <div>
                            <h2>
                                {editingId
                                    ? "Update Appointment"
                                    : "Book New Appointment"}
                            </h2>

                            <p>
                                {isPatient
                                    ? "Select a doctor and provide your appointment details."
                                    : "Enter patient, doctor and appointment details."}
                            </p>
                        </div>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="appointments-form-grid">

                            {canManageAppointments && (
                                <div className="form-group">
                                    <label>
                                        <UserRound size={14} />
                                        Select Patient *
                                    </label>

                                    <select
                                        name="patientId"
                                        value={form.patientId}
                                        onChange={handleChange}
                                        required
                                        disabled={Boolean(editingId)}
                                    >
                                        <option value="">
                                            -- Select Patient --
                                        </option>

                                        {patients.map((patient) => (
                                            <option
                                                key={patient._id}
                                                value={patient._id}
                                            >
                                                {patient.name} - {patient.phone}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="form-group">
                                <label>
                                    <Stethoscope size={14} />
                                    Select Doctor *
                                </label>

                                <select
                                    name="doctorId"
                                    value={form.doctorId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        -- Select Doctor --
                                    </option>

                                    {doctors.map((doctor) => (
                                        <option
                                            key={doctor._id}
                                            value={doctor._id}
                                        >
                                            {doctor.name} - {doctor.specialization}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedDoctor && (
                                <div className="form-group">
                                    <label>
                                        <CalendarDays size={14} />
                                        Doctor's Available Days
                                    </label>

                                    <div className="appointments-form-hint">
                                        {doctorAvailableDays.length > 0
                                            ? doctorAvailableDays.join(", ")
                                            : "No available days configured for this doctor."}
                                    </div>
                                </div>
                            )}

                            <div className="form-group">
                                <label>
                                    <CalendarDays size={14} />
                                    Appointment Date *
                                </label>

                                <input
                                    type="date"
                                    name="appointmentDate"
                                    min={getTodayDate()}
                                    value={form.appointmentDate}
                                    onChange={handleChange}
                                    required
                                    disabled={
                                        !selectedDoctor ||
                                        doctorAvailableDays.length === 0
                                    }
                                />

                                {selectedDoctor && doctorAvailableDays.length > 0 && (
                                    <small className="appointments-form-hint">
                                        Select a date that falls on one of the doctor's available days.
                                    </small>
                                )}
                            </div>

                            <div className="form-group">
                                <label>
                                    <Clock size={14} />
                                    Appointment Time *
                                </label>

                                <input
                                    type="time"
                                    name="appointmentTime"
                                    value={form.appointmentTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Reason for Appointment *</label>

                                <input
                                    name="reason"
                                    placeholder="Enter appointment reason"
                                    value={form.reason}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {canManageAppointments && editingId && (
                                <div className="form-group">
                                    <label>Appointment Status</label>

                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                    >
                                        <option value="Booked">Booked</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
                            )}

                        </div>

                        {doctors.length === 0 && (
                            <p className="appointments-form-hint">
                                No doctors are registered yet. Please contact
                                the hospital administrator.
                            </p>
                        )}

                        {selectedDoctor && doctorAvailableDays.length === 0 && (
                            <p className="appointments-form-hint">
                                This doctor has no available days configured.
                                Please contact the hospital administrator.
                            </p>
                        )}

                        {canManageAppointments && patients.length === 0 && (
                            <p className="appointments-form-hint">
                                Please register at least one patient before
                                booking an appointment.
                            </p>
                        )}

                        <div className="appointments-form-actions">

                            <button
                                type="button"
                                className="appointments-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="appointments-submit-btn"
                                disabled={
                                    submitting ||
                                    doctors.length === 0 ||
                                    (canManageAppointments && patients.length === 0) ||
                                    !selectedDoctor ||
                                    doctorAvailableDays.length === 0
                                }
                            >
                                <Save size={17} />

                                {submitting
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Appointment"
                                        : "Book Appointment"}
                            </button>

                        </div>

                    </form>

                </div>
            )}

            {/* Appointment Records */}

            <div className="appointments-records-card">

                <div className="appointments-records-header">

                    <div>
                        <h2>
                            {isPatient
                                ? "My Appointment Records"
                                : isDoctor
                                    ? "Assigned Appointments"
                                    : "Appointment Records"}
                        </h2>

                        <p>
                            Showing {filteredAppointments.length} of {appointments.length} records
                        </p>
                    </div>

                    <div className="appointments-filters">

                        <div className="appointments-search">
                            <Search size={17} />

                            <input
                                type="text"
                                placeholder="Search patient or doctor..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="appointments-filter-select">
                            <Filter size={15} />

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Status</option>
                                <option value="Booked">Booked</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        <input
                            type="date"
                            className="appointments-date-filter"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            title="Filter by appointment date"
                        />

                    </div>

                </div>

                <div className="appointments-table-wrapper">

                    <table className="appointments-table">

                        <thead>
                            <tr>
                                {(canManageAppointments || isDoctor) && (
                                    <th>Patient</th>
                                )}

                                {(canManageAppointments || isPatient) && (
                                    <th>Doctor</th>
                                )}

                                <th>Date & Time</th>
                                <th>Reason</th>
                                <th>Status</th>

                                {canManageAppointments && <th>Actions</th>}
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={
                                            (canManageAppointments || isDoctor ? 1 : 0) +
                                            (canManageAppointments || isPatient ? 1 : 0) +
                                            3 +
                                            (canManageAppointments ? 1 : 0)
                                        }
                                        className="appointments-empty"
                                    >
                                        Loading appointments...
                                    </td>
                                </tr>
                            ) : filteredAppointments.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={
                                            (canManageAppointments || isDoctor ? 1 : 0) +
                                            (canManageAppointments || isPatient ? 1 : 0) +
                                            3 +
                                            (canManageAppointments ? 1 : 0)
                                        }
                                        className="appointments-empty"
                                    >
                                        No appointments found.
                                    </td>
                                </tr>
                            ) : (
                                filteredAppointments.map((appointment) => (
                                    <tr key={appointment._id}>

                                        {(canManageAppointments || isDoctor) && (
                                            <td>
                                                <div className="appointment-person">

                                                    <div className="appointment-person-avatar">
                                                        <UserRound size={17} />
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {appointment.patientName || "Patient"}
                                                        </strong>

                                                        <span>
                                                            ID: {appointment._id?.slice(-6).toUpperCase()}
                                                        </span>
                                                    </div>

                                                </div>
                                            </td>
                                        )}

                                        {(canManageAppointments || isPatient) && (
                                            <td>
                                                <div className="appointment-doctor">
                                                    <Stethoscope size={15} />

                                                    <span>
                                                        {appointment.doctorName || "Doctor"}
                                                    </span>
                                                </div>
                                            </td>
                                        )}

                                        <td>
                                            <div className="appointment-datetime">
                                                <strong>
                                                    {formatDate(appointment.appointmentDate)}
                                                </strong>

                                                <span>
                                                    <Clock size={12} />
                                                    {appointment.appointmentTime || "Not specified"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="appointment-reason">
                                                {appointment.reason || "Not specified"}
                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className={`appointment-status ${
                                                    appointment.status?.toLowerCase()
                                                }`}
                                            >
                                                {appointment.status}
                                            </span>
                                        </td>

                                        {canManageAppointments && (
                                            <td>
                                                <div className="appointment-actions">

                                                    <button
                                                        className="appointment-edit-btn"
                                                        title="Edit or reschedule"
                                                        type="button"
                                                        onClick={() =>
                                                            editAppointment(appointment)
                                                        }
                                                    >
                                                        <Edit3 size={15} />
                                                    </button>

                                                    {appointment.status === "Booked" && (
                                                        <>
                                                            <button
                                                                className="appointment-complete-btn"
                                                                title="Mark completed"
                                                                type="button"
                                                                onClick={() =>
                                                                    updateStatus(
                                                                        appointment._id,
                                                                        "Completed"
                                                                    )
                                                                }
                                                            >
                                                                <CheckCircle size={15} />
                                                            </button>

                                                            <button
                                                                className="appointment-cancel-btn"
                                                                title="Cancel appointment"
                                                                type="button"
                                                                onClick={() =>
                                                                    updateStatus(
                                                                        appointment._id,
                                                                        "Cancelled"
                                                                    )
                                                                }
                                                            >
                                                                <XCircle size={15} />
                                                            </button>
                                                        </>
                                                    )}

                                                    {isAdmin && (
                                                        <button
                                                            className="appointment-delete-btn"
                                                            title="Delete appointment"
                                                            type="button"
                                                            onClick={() =>
                                                                deleteAppointment(appointment._id)
                                                            }
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    )}

                                                </div>
                                            </td>
                                        )}

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            <div className="appointments-footer">
                Hospital Management System · Appointment Services
            </div>

        </div>
    );
}

export default Appointments;
