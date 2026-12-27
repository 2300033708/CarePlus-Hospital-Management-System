
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

import {
    Users,
    Stethoscope,
    CalendarDays,
    Activity,
    Clock,
    CheckCircle,
    UserPlus,
    CalendarPlus,
    ArrowRight,
    Hospital,
    HeartPulse,
    ClipboardList,
    UserRound,
    BriefcaseMedical
} from "lucide-react";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const role = user?.role || "admin";

    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, [role]);

    const getArray = (data, key) => {
        if (Array.isArray(data)) return data;
        return data?.[key] || data?.data || [];
    };

    const fetchDashboardData = async () => {
        setLoading(true);

        try {
            if (role === "admin" || role === "receptionist") {
                const [patientRes, doctorRes, appointmentRes] =
                    await Promise.all([
                        api.get("/patients"),
                        api.get("/doctors"),
                        api.get("/appointments")
                    ]);

                setPatients(getArray(patientRes.data, "patients"));
                setDoctors(getArray(doctorRes.data, "doctors"));
                setAppointments(
                    getArray(appointmentRes.data, "appointments")
                );

            } else if (role === "doctor") {
                const [doctorRes, appointmentRes] =
                    await Promise.all([
                        api.get("/doctors"),
                        api.get("/appointments")
                    ]);

                setDoctors(getArray(doctorRes.data, "doctors"));
                setAppointments(
                    getArray(appointmentRes.data, "appointments")
                );
            }

        } catch (error) {
            console.error("Dashboard data error:", error);
        } finally {
            setLoading(false);
        }
    };

    const today = new Date();

    const isToday = (dateValue) => {
        if (!dateValue) return false;

        const date = new Date(dateValue);

        return (
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        );
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return "Not available";

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) return "Invalid date";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const todayAppointments = appointments.filter(
        (appointment) =>
            isToday(appointment.appointmentDate) &&
            appointment.status !== "Cancelled"
    );

    const bookedAppointments = appointments.filter(
        (appointment) => appointment.status === "Booked"
    );

    const completedAppointments = appointments.filter(
        (appointment) => appointment.status === "Completed"
    );

    const cancelledAppointments = appointments.filter(
        (appointment) => appointment.status === "Cancelled"
    );

    const recentPatients = [...patients]
        .sort(
            (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
        )
        .slice(0, 5);

    const upcomingAppointments = appointments
        .filter((appointment) => {
            if (!appointment.appointmentDate) return false;

            const appointmentDate = new Date(
                appointment.appointmentDate
            );

            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);

            return (
                appointmentDate >= todayStart &&
                appointment.status !== "Cancelled" &&
                appointment.status !== "Completed"
            );
        })
        .sort(
            (a, b) =>
                new Date(a.appointmentDate) -
                new Date(b.appointmentDate)
        )
        .slice(0, 5);

    const departmentCounts = doctors.reduce((result, doctor) => {
        const department =
            doctor.specialization || "General Medicine";

        result[department] = (result[department] || 0) + 1;

        return result;
    }, {});

    const departments = Object.entries(departmentCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <Activity size={30} />
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    // ==========================================
    // DOCTOR DASHBOARD
    // ==========================================

    if (role === "doctor") {
        return (
            <div className="dashboard">

                <div className="dashboard-header">
                    <div>
                        <span className="dashboard-label">
                            DOCTOR PORTAL
                        </span>

                        <h1>Welcome, {user?.name || "Doctor"}</h1>

                        <p>
                            Here's your hospital activity overview.
                        </p>
                    </div>

                    <div className="dashboard-date">
                        <CalendarDays size={18} />
                        {formatDate(today)}
                    </div>
                </div>

                <div className="hospital-banner">
                    <div className="banner-content">
                        <span>DOCTOR WORKSPACE</span>

                        <h2>Better Care Through Better Healthcare</h2>

                        <p>
                            Review appointments and stay updated
                            with your hospital activities.
                        </p>

                        <Link
                            to="/appointments"
                            className="banner-button"
                        >
                            View Appointments
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="banner-icon">
                        <Stethoscope size={100} />
                        <HeartPulse size={45} />
                    </div>
                </div>

                <div className="dashboard-section-heading">
                    <div>
                        <h2>My Work Overview</h2>
                        <p>Appointment activity and hospital information</p>
                    </div>
                </div>

                <div className="dashboard-stats-grid">

                    <div className="hospital-stat-card">
                        <div className="stat-icon purple">
                            <CalendarDays size={23} />
                        </div>
                        <h2>{todayAppointments.length}</h2>
                        <h3>Today's Appointments</h3>
                        <p>Scheduled for today</p>
                    </div>

                    <div className="hospital-stat-card">
                        <div className="stat-icon teal">
                            <Clock size={23} />
                        </div>
                        <h2>{bookedAppointments.length}</h2>
                        <h3>Pending Appointments</h3>
                        <p>Awaiting consultation</p>
                    </div>

                    <div className="hospital-stat-card">
                        <div className="stat-icon green">
                            <CheckCircle size={23} />
                        </div>
                        <h2>{completedAppointments.length}</h2>
                        <h3>Completed Visits</h3>
                        <p>Completed appointments</p>
                    </div>

                    <div className="hospital-stat-card">
                        <div className="stat-icon blue">
                            <Stethoscope size={23} />
                        </div>
                        <h2>{doctors.length}</h2>
                        <h3>Doctor Directory</h3>
                        <p>Registered doctors</p>
                    </div>

                </div>

                <div className="dashboard-panel">

                    <div className="panel-heading">
                        <div>
                            <h2>Upcoming Appointments</h2>
                            <p>Scheduled patient visits</p>
                        </div>

                        <Link to="/appointments">
                            View All
                            <ArrowRight size={15} />
                        </Link>
                    </div>

                    {upcomingAppointments.length === 0 ? (
                        <div className="dashboard-empty">
                            No upcoming appointments available.
                        </div>
                    ) : (
                        <div className="dashboard-list">
                            {upcomingAppointments.map((appointment) => (
                                <div
                                    className="appointment-list-item"
                                    key={appointment._id}
                                >
                                    <div className="appointment-date-icon">
                                        <CalendarDays size={20} />
                                    </div>

                                    <div className="appointment-list-info">
                                        <h4>{appointment.patientName}</h4>

                                        <p>{appointment.doctorName}</p>

                                        <span>
                                            {formatDate(
                                                appointment.appointmentDate
                                            )} · {appointment.appointmentTime}
                                        </span>
                                    </div>

                                    <span className="dashboard-booked-badge">
                                        {appointment.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                </div>

                <div className="dashboard-panel quick-actions-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Doctor Quick Actions</h2>
                            <p>Access your hospital workspace</p>
                        </div>
                    </div>

                    <div className="quick-actions-grid">

                        <Link to="/appointments" className="quick-action">
                            <CalendarDays size={23} />
                            <span>View Appointments</span>
                            <ArrowRight size={16} />
                        </Link>

                        <Link to="/doctors" className="quick-action">
                            <Stethoscope size={23} />
                            <span>Doctor Directory</span>
                            <ArrowRight size={16} />
                        </Link>

                    </div>
                </div>

                <div className="dashboard-footer">
                    Hospital Management System · Doctor Portal
                </div>

            </div>
        );
    }

    // ==========================================
    // RECEPTIONIST DASHBOARD
    // ==========================================

    if (role === "receptionist") {
        return (
            <div className="dashboard">

                <div className="dashboard-header">
                    <div>
                        <span className="dashboard-label">
                            RECEPTION DESK
                        </span>

                        <h1>Welcome, {user?.name || "Receptionist"}</h1>

                        <p>
                            Manage patient registrations and appointments.
                        </p>
                    </div>

                    <div className="dashboard-date">
                        <CalendarDays size={18} />
                        {formatDate(today)}
                    </div>
                </div>

                <div className="hospital-banner">
                    <div className="banner-content">
                        <span>FRONT DESK WORKSPACE</span>

                        <h2>Every Patient, Every Visit Matters</h2>

                        <p>
                            Coordinate registrations, doctor information
                            and daily appointment schedules.
                        </p>

                        <Link
                            to="/patients"
                            className="banner-button"
                        >
                            Register Patient
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="banner-icon">
                        <Hospital size={100} />
                        <Users size={45} />
                    </div>
                </div>

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Front Desk Overview</h2>
                        <p>Daily hospital operations</p>
                    </div>
                </div>

                <div className="dashboard-stats-grid">

                    <div className="hospital-stat-card">
                        <div className="stat-icon blue">
                            <Users size={23} />
                        </div>
                        <h2>{patients.length}</h2>
                        <h3>Total Patients</h3>
                        <p>Registered patients</p>
                    </div>

                    <div className="hospital-stat-card">
                        <div className="stat-icon teal">
                            <Stethoscope size={23} />
                        </div>
                        <h2>{doctors.length}</h2>
                        <h3>Total Doctors</h3>
                        <p>Doctor directory</p>
                    </div>

                    <div className="hospital-stat-card">
                        <div className="stat-icon purple">
                            <CalendarDays size={23} />
                        </div>
                        <h2>{todayAppointments.length}</h2>
                        <h3>Today's Appointments</h3>
                        <p>Scheduled visits</p>
                    </div>

                    <div className="hospital-stat-card">
                        <div className="stat-icon green">
                            <CheckCircle size={23} />
                        </div>
                        <h2>{bookedAppointments.length}</h2>
                        <h3>Booked Appointments</h3>
                        <p>Upcoming bookings</p>
                    </div>

                </div>

                <div className="dashboard-two-column">

                    <div className="dashboard-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Recent Patient Registrations</h2>
                                <p>Latest patient records</p>
                            </div>

                            <Link to="/patients">
                                View All
                                <ArrowRight size={15} />
                            </Link>
                        </div>

                        {recentPatients.length === 0 ? (
                            <div className="dashboard-empty">
                                No patient registrations found.
                            </div>
                        ) : (
                            <div className="dashboard-list">
                                {recentPatients.map((patient) => (
                                    <div
                                        className="patient-list-item"
                                        key={patient._id}
                                    >
                                        <div className="patient-avatar">
                                            <Users size={19} />
                                        </div>

                                        <div className="patient-list-info">
                                            <h4>{patient.name}</h4>
                                            <p>
                                                {patient.disease ||
                                                    "General Checkup"}
                                            </p>
                                        </div>

                                        <span className="patient-date">
                                            {formatDate(patient.createdAt)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>

                    <div className="dashboard-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Upcoming Appointments</h2>
                                <p>Patient visit schedule</p>
                            </div>

                            <Link to="/appointments">
                                View All
                                <ArrowRight size={15} />
                            </Link>
                        </div>

                        {upcomingAppointments.length === 0 ? (
                            <div className="dashboard-empty">
                                No upcoming appointments.
                            </div>
                        ) : (
                            <div className="dashboard-list">
                                {upcomingAppointments.map((appointment) => (
                                    <div
                                        className="appointment-list-item"
                                        key={appointment._id}
                                    >
                                        <div className="appointment-date-icon">
                                            <CalendarDays size={20} />
                                        </div>

                                        <div className="appointment-list-info">
                                            <h4>{appointment.patientName}</h4>
                                            <p>{appointment.doctorName}</p>
                                            <span>
                                                {formatDate(
                                                    appointment.appointmentDate
                                                )} · {appointment.appointmentTime}
                                            </span>
                                        </div>

                                        <span className="dashboard-booked-badge">
                                            {appointment.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>

                </div>

                <div className="dashboard-panel quick-actions-panel">

                    <div className="panel-heading">
                        <div>
                            <h2>Reception Quick Actions</h2>
                            <p>Frequently used front-desk operations</p>
                        </div>
                    </div>

                    <div className="quick-actions-grid">

                        <Link to="/patients" className="quick-action">
                            <UserPlus size={23} />
                            <span>Register Patient</span>
                            <ArrowRight size={16} />
                        </Link>

                        <Link to="/appointments" className="quick-action">
                            <CalendarPlus size={23} />
                            <span>Book Appointment</span>
                            <ArrowRight size={16} />
                        </Link>

                        <Link to="/doctors" className="quick-action">
                            <Stethoscope size={23} />
                            <span>View Doctors</span>
                            <ArrowRight size={16} />
                        </Link>

                    </div>

                </div>

                <div className="dashboard-footer">
                    Hospital Management System · Receptionist Portal
                </div>

            </div>
        );
    }

    // ==========================================
    // ADMIN DASHBOARD
    // ==========================================

    const statCards = [
        {
            title: "Total Patients",
            count: patients.length,
            icon: <Users size={23} />,
            color: "blue",
            description: "Registered patients"
        },
        {
            title: "Total Doctors",
            count: doctors.length,
            icon: <Stethoscope size={23} />,
            color: "teal",
            description: "Available doctor records"
        },
        {
            title: "Today's Appointments",
            count: todayAppointments.length,
            icon: <CalendarDays size={23} />,
            color: "purple",
            description: "Scheduled for today"
        },
        {
            title: "Completed Visits",
            count: completedAppointments.length,
            icon: <CheckCircle size={23} />,
            color: "green",
            description: "Completed appointments"
        }
    ];

    return (
        <div className="dashboard">

            <div className="dashboard-header">
                <div>
                    <span className="dashboard-label">
                        HOSPITAL ADMINISTRATION
                    </span>

                    <h1>Welcome, {user?.name || "Admin"}</h1>

                    <p>
                        Here's your hospital's activity overview.
                    </p>
                </div>

                <div className="dashboard-date">
                    <CalendarDays size={18} />

                    <span>
                        {today.toLocaleDateString("en-IN", {
                            weekday: "long",
                            day: "2-digit",
                            month: "long",
                            year: "numeric"
                        })}
                    </span>
                </div>
            </div>

            <div className="hospital-banner">
                <div className="banner-content">
                    <span>HEALTHCARE MANAGEMENT</span>

                    <h2>Care, Management & Excellence</h2>

                    <p>
                        Manage hospital operations, patient records,
                        doctors and appointments from one place.
                    </p>

                    <Link to="/patients" className="banner-button">
                        Manage Patients
                        <ArrowRight size={17} />
                    </Link>
                </div>

                <div className="banner-icon">
                    <Hospital size={100} />
                    <HeartPulse size={45} />
                </div>
            </div>

            <div className="dashboard-section-heading">
                <div>
                    <h2>Hospital Overview</h2>
                    <p>Key statistics and performance</p>
                </div>
            </div>

            <div className="dashboard-stats-grid">
                {statCards.map((card, index) => (
                    <div className="hospital-stat-card" key={index}>
                        <div className="stat-top">
                            <div className={`stat-icon ${card.color}`}>
                                {card.icon}
                            </div>
                        </div>

                        <h2>{card.count}</h2>
                        <h3>{card.title}</h3>
                        <p>{card.description}</p>
                    </div>
                ))}
            </div>

            <div className="dashboard-section-heading">
                <div>
                    <h2>Appointment Summary</h2>
                    <p>Current appointment status</p>
                </div>

                <Link to="/appointments" className="view-all-link">
                    View Appointments
                    <ArrowRight size={16} />
                </Link>
            </div>

            <div className="appointment-summary-grid">

                <div className="summary-box">
                    <div className="summary-icon booked">
                        <Clock size={22} />
                    </div>
                    <div>
                        <h3>{bookedAppointments.length}</h3>
                        <p>Booked</p>
                    </div>
                </div>

                <div className="summary-box">
                    <div className="summary-icon completed">
                        <CheckCircle size={22} />
                    </div>
                    <div>
                        <h3>{completedAppointments.length}</h3>
                        <p>Completed</p>
                    </div>
                </div>

                <div className="summary-box">
                    <div className="summary-icon cancelled">
                        <ClipboardList size={22} />
                    </div>
                    <div>
                        <h3>{cancelledAppointments.length}</h3>
                        <p>Cancelled</p>
                    </div>
                </div>

            </div>

            <div className="dashboard-two-column">

                <div className="dashboard-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Recent Patients</h2>
                            <p>Latest registered patients</p>
                        </div>

                        <Link to="/patients">
                            View All
                            <ArrowRight size={15} />
                        </Link>
                    </div>

                    {recentPatients.length === 0 ? (
                        <div className="dashboard-empty">
                            No patient records available.
                        </div>
                    ) : (
                        <div className="dashboard-list">
                            {recentPatients.map((patient) => (
                                <div
                                    className="patient-list-item"
                                    key={patient._id}
                                >
                                    <div className="patient-avatar">
                                        <Users size={19} />
                                    </div>

                                    <div className="patient-list-info">
                                        <h4>{patient.name}</h4>
                                        <p>
                                            {patient.disease ||
                                                "General Checkup"}
                                        </p>
                                    </div>

                                    <span className="patient-date">
                                        {formatDate(patient.createdAt)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="dashboard-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Upcoming Appointments</h2>
                            <p>Scheduled patient visits</p>
                        </div>

                        <Link to="/appointments">
                            View All
                            <ArrowRight size={15} />
                        </Link>
                    </div>

                    {upcomingAppointments.length === 0 ? (
                        <div className="dashboard-empty">
                            No upcoming appointments.
                        </div>
                    ) : (
                        <div className="dashboard-list">
                            {upcomingAppointments.map((appointment) => (
                                <div
                                    className="appointment-list-item"
                                    key={appointment._id}
                                >
                                    <div className="appointment-date-icon">
                                        <CalendarDays size={20} />
                                    </div>

                                    <div className="appointment-list-info">
                                        <h4>{appointment.patientName}</h4>
                                        <p>{appointment.doctorName}</p>
                                        <span>
                                            {formatDate(
                                                appointment.appointmentDate
                                            )} · {appointment.appointmentTime}
                                        </span>
                                    </div>

                                    <span className="dashboard-booked-badge">
                                        {appointment.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>

            <div className="dashboard-panel department-panel">
                <div className="panel-heading">
                    <div>
                        <h2>Department Overview</h2>
                        <p>Doctor distribution by specialization</p>
                    </div>

                    <Link to="/doctors">
                        Manage Doctors
                        <ArrowRight size={15} />
                    </Link>
                </div>

                {departments.length === 0 ? (
                    <div className="dashboard-empty">
                        No doctor departments available.
                    </div>
                ) : (
                    <div className="department-grid">
                        {departments.map(([name, count]) => (
                            <div className="department-card" key={name}>
                                <div className="department-icon">
                                    <Stethoscope size={23} />
                                </div>

                                <div>
                                    <h3>{name}</h3>
                                    <p>
                                        {count} {count === 1 ? "Doctor" : "Doctors"}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="dashboard-panel quick-actions-panel">
                <div className="panel-heading">
                    <div>
                        <h2>Quick Actions</h2>
                        <p>Frequently used hospital operations</p>
                    </div>
                </div>

                <div className="quick-actions-grid">

                    <Link to="/patients" className="quick-action">
                        <UserPlus size={23} />
                        <span>Add / Manage Patients</span>
                        <ArrowRight size={16} />
                    </Link>

                    <Link to="/doctors" className="quick-action">
                        <Stethoscope size={23} />
                        <span>Manage Doctors</span>
                        <ArrowRight size={16} />
                    </Link>

                    <Link to="/appointments" className="quick-action">
                        <CalendarPlus size={23} />
                        <span>Book Appointment</span>
                        <ArrowRight size={16} />
                    </Link>

                    <Link to="/consultation" className="quick-action">
                        <ClipboardList size={23} />
                        <span>New Consultation</span>
                        <ArrowRight size={16} />
                    </Link>

                </div>
            </div>

            <div className="dashboard-footer">
                Hospital Management System · Administrative Dashboard
            </div>

        </div>
    );
}

export default Dashboard;
